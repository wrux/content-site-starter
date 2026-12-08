/**
 * llms.txt (https://llmstxt.org): a plain-text map of the site for AI answer
 * engines and agents: what the site is, its pages and its posts.
 */
import type { APIRoute } from 'astro';
import { getEmDashCollection } from 'emdash';
import { getSite } from '~/lib/site';

export const GET: APIRoute = async ({ site: siteUrl, url }) => {
  const origin = siteUrl?.origin ?? url.origin;
  const site = await getSite();
  const [{ entries: landingPages }, { entries: pages }, { entries: posts }] = await Promise.all([
    getEmDashCollection('landing_pages', { limit: 100 }),
    getEmDashCollection('pages', { limit: 100 }),
    getEmDashCollection('posts', { orderBy: { published_at: 'desc' }, limit: 100 }),
  ]);

  const lines = [
    `# ${site.title}`,
    '',
    `> ${site.tagline}`,
    '',
    '## Pages',
    '',
    `- [Home](${origin}/)`,
    `- [Posts](${origin}/posts): every post, newest first`,
    ...landingPages
      .filter((page) => page.id !== 'home')
      .map(
        (page) =>
          `- [${page.data.title}](${origin}/${page.id})${page.data.intro ? `: ${page.data.intro}` : ''}`,
      ),
    ...pages.map((page) => `- [${page.data.title}](${origin}/${page.id})`),
    '',
    '## Posts',
    '',
    ...posts.map(
      (post) =>
        `- [${post.data.title}](${origin}/posts/${post.id})${post.data.excerpt ? `: ${post.data.excerpt}` : ''}`,
    ),
    '',
  ];

  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=600' },
  });
};
