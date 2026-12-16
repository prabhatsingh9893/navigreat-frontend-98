import { API_BASE_URL, CARD_PATH } from './config';

let pending;
let directory;
let expiresAt = 0;

export function cachedMentors() {
  return Date.now() < expiresAt ? directory : undefined;
}

async function requestDirectory() {
  const response = await fetch(API_BASE_URL + CARD_PATH);
  if (!response.ok) throw new Error('Unable to load mentors');
  const data = await response.json();
  if (!data.success || !Array.isArray(data.mentors)) throw new Error('Invalid mentor list');
  directory = data.mentors.map(mentor =>
    mentor.image?.startsWith('/mentors/')
      ? { ...mentor, image: API_BASE_URL + mentor.image }
      : mentor
  );
  expiresAt = Date.now() + 30000;
  return directory;
}

export function getMentors() {
  const cached = cachedMentors();
  if (cached) return Promise.resolve(cached);
  pending ??= requestDirectory().finally(() => { pending = undefined; });
  return pending;
}
