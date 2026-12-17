import sharp from 'sharp'
import { apiBase, CARD_PATH } from './src/config.js'
import { build } from 'vite'
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { pages, head, origin, profiles } from './src/seo.js'

// Keep original brand assets for search engines. Serve a tab-sized icon and
// a lossless, full-resolution copy of the same logo to modern browsers.
await Promise.all([
  sharp('public/favicon.png').resize(64, 64).png().toFile('dist/favicon-64.png'),
  sharp('src/assets/startup-logo.png').webp({ lossless: true }).toFile('dist/startup-logo.webp')
])

// Render the same public pages at build time. No API calls or personal state.
await build({
  configFile: false,
  build: {
    ssr: 'src/prerender.jsx',
    outDir: 'node_modules/.cache/navigreat-ssr',
    rollupOptions: { output: { entryFileNames: 'render.mjs' } }
  }
})
const { render } = await import('./node_modules/.cache/navigreat-ssr/render.mjs')
const template = readFileSync('dist/index.html', 'utf8').replace('href="/favicon.png"', 'href="/favicon-64.png"')
// Discover the initial route and fonts before React runs.
const assets = readdirSync('dist/assets')
function preload(path) {
  const route = path === '/' ? 'HomePage' : path === '/mentors' ? 'MentorsPage' : null
  const directory = path === '/mentors' ? `<script>
    {
      const preload = document.createElement('link');
      preload.rel = 'preload';
      preload.as = 'fetch';
      preload.crossOrigin = 'anonymous';
      preload.href = (${apiBase})(location.hostname) + '${CARD_PATH}';
      document.head.appendChild(preload);
    }
  </script>` : ''
  return directory + assets.map(file => {
    if (route && (file.startsWith(route + '-') || file.startsWith('mentorDirectory-')) && file.endsWith('.js')) {
      return '<link rel="modulepreload" href="/assets/' + file + '">'
    }
    if (file.includes('-latin-wght-normal-') && file.endsWith('.woff2')) {
      return '<link rel="preload" href="/assets/' + file + '" as="font" type="font/woff2" crossorigin>'
    }
    return ''
  }).join('')
}
const links = Object.entries(pages).map(([path, page]) => `<a href="${path}">${page[2]}</a>`).join(' · ')
const social = Object.entries(profiles).map(([name, url]) => `<a href="${url}">${name}</a>`).join(' · ')
mkdirSync('dist/_pages', { recursive: true })
for (const [path, [, description, heading]] of Object.entries(pages)) {
  const prerender = path === '/' || path === '/mentors'
  const content = prerender ? render(path) :
    '<main style="max-width:65ch;margin:10vh auto;padding:1rem;font-family:system-ui"><h1>' + heading + '</h1><p>' + description + '</p><nav>' + links + '</nav><footer>NaviGreat on ' + social + '</footer></main>'
  const root = prerender ? '<div id="root" data-route="' + path + '">' : '<div id="root">'
  const html = template.replace('</head>', preload(path) + head(path) + '</head>')
    .replace('<div id="root"></div>', () => root + content + '</div>')
  if (!html.includes('<nav') || !html.includes('<h1')) throw Error('Missing static content for ' + path)
  writeFileSync(path === '/' ? 'dist/index.html' : 'dist/_pages' + path + '.html', html)
}
writeFileSync('dist/_pages/app.html', template.replace('</head>', head(null) + '</head>'))
const urls = Object.keys(pages).map(path => `  <url><loc>${origin}${path}</loc></url>`).join('\n')
writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>\n`)
