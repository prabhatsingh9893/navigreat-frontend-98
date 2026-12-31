export const origin = 'https://www.navigreat98.me'
export const profiles = {
  YouTube: 'https://www.youtube.com/channel/UC2UNSMKucYHe19FHZY7LfrA',
  LinkedIn: 'https://www.linkedin.com/company/navigreat-the-path-finder/',
  Instagram: 'https://www.instagram.com/navigreat98/',
  X: 'https://x.com/navigreat98'
}
export const pages = {
  '/': ['NaviGreat | Engineering Mentors and Career Guidance', 'Talk to IIT and NIT seniors on NaviGreat for help choosing an engineering branch, planning projects or preparing for interviews. Explore internships with NaviMatch.', 'NaviGreat student mentorship'],
  '/navimatch': ['NaviMatch by NaviGreat | Find Internships in India', 'Search internships in India by role and location. NaviMatch compares skills on your resume with listings in your browser. No account needed.', 'Find internships with NaviMatch by NaviGreat'],
  '/mentors': ['Find IIT & NIT Mentors for Engineering Guidance | NaviGreat', 'Browse college seniors by institute and engineering branch. Compare mentor backgrounds, view LinkedIn profiles where available, and sign in to start a conversation.', 'Find an engineering mentor'],
  '/about': ['About NaviGreat | Student Mentorship', 'Learn how NaviGreat connects aspiring engineers with college seniors who share first-hand advice on courses, campus life and career choices.', 'About NaviGreat'],
  '/contact': ['Contact NaviGreat | Student and Mentor Support', 'Contact the NaviGreat team for help with your account, mentoring sessions or becoming a mentor.', 'Contact support'],
  '/become-mentor': ['Become a Student Mentor | NaviGreat', 'Apply to mentor students on NaviGreat. Share your college experience and help juniors choose a branch, plan their studies and prepare for interviews.', 'Become a mentor'],
  '/privacy': ['Privacy Policy | NaviGreat', 'Read how NaviGreat collects, uses and protects information when students and mentors use the platform.', 'Privacy policy'],
  '/terms': ['Terms of Use | NaviGreat', 'Review the terms for using NaviGreat as a student or mentor, including your responsibilities when using the platform.', 'Terms of use']
}
export const intro = 'NaviGreat connects students with seniors from IITs, NITs and other colleges. Compare mentors by college and branch, then start a one-on-one conversation.'
export const questions = [
  ['Choosing a branch', 'What does a typical week in your branch look like?', 'Bring your shortlist of colleges. Ask about lab hours, electives and projects so you can compare what you would actually study.'],
  ['Finding an internship', 'Which project helped you get your first interview?', 'Share one project and the role you want. Ask your mentor which skill to practise next and how to show it on your résumé.'],
  ['Preparing for placements', 'How would you explain this project in an interview?', 'Try a two-minute explanation. Ask your mentor to challenge one design choice and point out where your answer needs evidence.']
]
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
    '@id': url + (path === '/' ? '#website' : '#page'),
    inLanguage: 'en-IN',
    ...(path !== '/' && { isPartOf: { '@id': origin + '/#website' } }),
    publisher: {
      '@type': 'Organization', '@id': origin + '/#organization',
      name: 'NaviGreat', url: origin + '/', logo: origin + '/favicon.png',
      description: intro,
      sameAs: Object.values(profiles)
    }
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
<meta data-seo name="twitter:site" content="@navigreat98">
<script data-seo type="application/ld+json">${JSON.stringify(schema)}</script>`
}
export function updateHead(path) {
  document.head.querySelectorAll('[data-seo]').forEach(node => node.remove())
  document.head.insertAdjacentHTML('beforeend', head(path))
}
