import { API_BASE_URL, CARD_PATH } from './config';

const mentorHeadlines = new Map([
  ['693a9122b6c23dd573da11ac', 'B.Tech Pre-Final Year, Electrical Engineering at MANIT Bhopal | Railway Industrial Training | Power Systems & Controls | Full-Stack Development'],
  ['693c5aa09fc6bc2330ed33e1', 'Materials & Metallurgical Engineering at MANIT Bhopal | ISTE SC MANIT | Frontend Projects'],
  ['6950d1bf1dd6738a21f20004', 'B.Tech Electronics & Communication Engineering at MANIT Bhopal | NCC'],
  ['6957a958999f7da14b09f7a9', 'B.Plan at MANIT Bhopal | Urban Planning | Transportation Planning'],
  ['6a2408414ffbecfe21546aa0', 'B.Tech Civil Engineering at MANIT Bhopal | Highway Engineering | Research Internship at MNIT Jaipur'],
  ['6a34ed864ffbecfe21546c66', 'ML Researcher & AI/ML Content Writer | NIT Kurukshetra | Research Internship at IIT Roorkee'],
  ['6a357c2f4ffbecfe21546cb2', 'Software Development Engineer at Carelon Global Solutions India | Backend & AI Engineering | NIT Kurukshetra'],
  ['6a3c1a264ffbecfe21547199', 'B.Tech Chemical Engineering at MANIT Bhopal | Industrial Internship at IndianOil'],
  ['6a3ce6684ffbecfe215471ef', 'Civil Engineering at Rajasthan Technical University | AutoCAD | Photoshop & Canva'],
  ['6a3d18984ffbecfe215471fd', 'Electronics & Communication Engineering at MANIT Bhopal'],
  ['6a3d3e1a4ffbecfe2154720d', 'B.Tech Electrical Engineering at NIT Patna | MATLAB | AutoCAD & EAGLE'],
  ['6a45e53bca8cf5f39de9704d', 'Architect & Environmental Planner | SPA Bhopal | AMRUT Centre, MNIT Jaipur | QGIS'],
  ['6a45e5eaca8cf5f39de97074', 'Data Science at IIT Madras | Internship at AMRUT Centre, MNIT Jaipur | Data Analytics'],
]);

let pending;
let directory;
let expiresAt = 0;

export function getMentorHeadline(id) {
  return mentorHeadlines.get(id);
}

export function getMentorLinkedInUrl(mentor) {
  const url = mentor.linkedinUrl;
  return typeof url === 'string' && /^https:\/\/www\.linkedin\.com\/in\/[a-z0-9-]{3,100}\/$/i.test(url) ? url : '';
}

export function cachedMentors() {
  return Date.now() < expiresAt ? directory : undefined;
}

async function requestDirectory() {
  const response = await fetch(API_BASE_URL + CARD_PATH);
  if (!response.ok) throw new Error('Unable to load mentors');
  const data = await response.json();
  if (!data.success || !Array.isArray(data.mentors)) throw new Error('Invalid mentor list');
  directory = data.mentors.map(mentor => ({
    ...mentor,
    headline: getMentorHeadline(mentor._id),
    linkedinUrl: getMentorLinkedInUrl(mentor),
    image: mentor.image?.startsWith('/mentors/') ? API_BASE_URL + mentor.image : mentor.image,
  }));
  expiresAt = Date.now() + 30000;
  return directory;
}

export function getMentors() {
  const cached = cachedMentors();
  if (cached) return Promise.resolve(cached);
  pending ??= requestDirectory().finally(() => { pending = undefined; });
  return pending;
}
