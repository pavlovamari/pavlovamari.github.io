const base = import.meta.env.BASE_URL.replace(/\/$/, '');

export function sitePath(href) {
  return href.startsWith('/') && !href.startsWith('//') ? `${base}${href}` : href;
}
