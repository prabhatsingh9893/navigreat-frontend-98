export function eventReturnPath(searchParams) {
  const path = searchParams.get('next') || '';
  return /^\/events\/[a-f0-9]{24}$/i.test(path) ? path : '';
}
