export function apiBase(hostname) {
  const local = hostname === 'localhost' || hostname === '127.0.0.1' ||
    hostname.startsWith('192.168.') || hostname.startsWith('10.');
  return local ? '/api' : 'https://navigreat-backend-98.onrender.com/api';
}

export const API_BASE_URL = apiBase(typeof window === 'undefined' ? '' : window.location.hostname);
export const CARD_PATH = '/mentors?view=cards';
