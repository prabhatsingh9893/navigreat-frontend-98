export const origin = 'https://www.navigreat98.me'
export const pages = {
  '/': ['IIT & NIT Mentorship for Students | NaviGreat', 'Connect with seniors from IITs, NITs and other universities for one-on-one guidance on college choices, career planning and interview preparation.', 'Student mentorship'],
  '/mentors': ['Find an IIT or NIT Mentor | NaviGreat', 'Search by college or engineering branch, compare session fees and sign in to view a mentor’s profile before booking a session.', 'Find a mentor'],
  '/about': ['About NaviGreat | Student Mentorship', 'Learn how NaviGreat connects aspiring engineers with college seniors who share first-hand advice on courses, campus life and career choices.', 'About NaviGreat'],
  '/contact': ['Contact NaviGreat | Student and Mentor Support', 'Contact the NaviGreat team for help with your account, mentoring sessions or becoming a mentor.', 'Contact support'],
  '/become-mentor': ['Become a Student Mentor | NaviGreat', 'Apply to mentor students on NaviGreat. Share your college experience and help juniors choose a branch, plan their studies and prepare for interviews.', 'Become a mentor'],
  '/privacy': ['Privacy Policy | NaviGreat', 'Read how NaviGreat collects, uses and protects information when students and mentors use the platform.', 'Privacy policy'],
  '/terms': ['Terms of Use | NaviGreat', 'Review the terms for using NaviGreat as a student or mentor, including your responsibilities when using the platform.', 'Terms of use']
}
const escape = value => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')
export function head(path) {
  const page = pages[path]
  if (!page) return '<title data-seo>NaviGreat</title><meta data-seo name="robots" content="noindex,follow">'
  const [title, description] = page.map(escape)
  const url = origin + path
  const schema = {
    '@context': 'https://schema.org',
    '@type': path === '/' ? 'WebSite' : path === '/about' ? 'AboutPage' : path === '/contact' ? 'ContactPage' : path === '/mentors' ? 'CollectionPage' : 'WebPage',
    name: path === '/' ? 'NaviGreat' : page[0], url, description: page[1],
    publisher: { '@type': 'Organization', name: 'NaviGreat', url: origin + '/', logo: origin + '/favicon.png' }
  }
  return `<title data-seo>${title}</title>
<link data-seo rel="canonical" href="${url}">
<meta data-seo name="description" content="${description}">
<meta data-seo property="og:title" content="${title}">
<meta data-seo property="og:description" content="${description}">
<meta data-seo property="og:url" content="${url}">
<meta data-seo property="og:site_name" content="NaviGreat">
<meta data-seo property="og:type" content="website">
<meta data-seo property="og:image" content="${origin}/screenshot-og.png">
<meta data-seo name="twitter:card" content="summary_large_image">
<script data-seo type="application/ld+json">${JSON.stringify(schema)}</script>`
}
export function updateHead(path) {
  document.head.querySelectorAll('[data-seo]').forEach(node => node.remove())
  document.head.insertAdjacentHTML('beforeend', head(path))
}
