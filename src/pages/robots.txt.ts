import type { APIRoute } from 'astro';
import { sitePath } from '../site-path.js';

export const GET: APIRoute = ({ site }) => {
  const sitemap = new URL(sitePath('/sitemap-index.xml'), site);

  return new Response(`User-agent: *
Allow: /

Sitemap: ${sitemap.href}
`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
