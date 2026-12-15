import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { pages, head, origin, intro, questions } from './src/seo.js'

const template = readFileSync('dist/index.html', 'utf8')
const guide = '<h2>What to ask your mentor</h2>' + questions.map(([topic, question, tip]) =>
  `<h3>${topic}</h3><p><strong>${question}</strong></p><p>${tip}</p>`
).join('') + '<a href="/mentors">Compare mentors and session fees</a>'
const links = Object.entries(pages).map(([path, page]) => `<a href="${path}">${page[2]}</a>`).join(' · ')
mkdirSync('dist/_pages', { recursive: true })
for (const [path, [, description, heading]] of Object.entries(pages)) {
  const html = template.replace('</head>', head(path) + '</head>')
    .replace('<div id="root"></div>', `<div id="root"><main style="max-width:65ch;margin:10vh auto;padding:1rem;font-family:system-ui"><h1>${heading}</h1><p>${path === '/' ? intro : description}</p>${path === '/' ? guide : ''}<nav>${links}</nav></main></div>`)
  if (!html.includes('<nav>')) throw Error('Missing static content for ' + path)
  writeFileSync(path === '/' ? 'dist/index.html' : 'dist/_pages' + path + '.html', html)
}
writeFileSync('dist/_pages/app.html', template.replace('</head>', head(null) + '</head>'))
const urls = Object.keys(pages).map(path => `  <url><loc>${origin}${path}</loc></url>`).join('\n')
writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>\n`)
