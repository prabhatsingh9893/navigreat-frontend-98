import { API_BASE_URL } from './config';

let pending;
let directory;
let expiresAt = 0;

export function cachedMentors() {
  return Date.now() < expiresAt ? directory : undefined;
}

async function requestDirectory() {
  const response = await fetch(API_BASE_URL + '/mentors');
  if (!response.ok) throw new Error('Unable to load mentors');
  const data = await response.json();
  if (!data.success || !Array.isArray(data.mentors)) throw new Error('Invalid mentor list');
  directory = data.mentors;
  expiresAt = Date.now() + 30000;
  return directory;
}

export function getMentors() {
  const cached = cachedMentors();
  if (cached) return Promise.resolve(cached);
  pending ??= requestDirectory().finally(() => { pending = undefined; });
  return pending;
}
