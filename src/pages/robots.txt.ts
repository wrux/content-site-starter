/** robots.txt pointing at EmDash's sitemap index, with the admin kept out. */
import type { APIRoute } from 'astro';

export const GET: APIRoute = ({ site, url }) => {
  const origin = site?.origin ?? url.origin;
  const body = [
    'User-agent: *',
    'Allow: /',
    'Disallow: /_emdash/',
    'Disallow: /admin',
    '',
    `Sitemap: ${origin}/sitemap.xml`,
    '',
  ];
  return new Response(body.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
