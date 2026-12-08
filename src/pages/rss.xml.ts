/** RSS 2.0 feed of the latest posts, linked from every page's <head>. */
import type { APIRoute } from 'astro';
import { getEmDashCollection } from 'emdash';
import { getSite } from '~/lib/site';

const escape = (text: string) =>
  text.replace(
    /[<>&'"]/g,
    (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' })[c]!,
  );

export const GET: APIRoute = async ({ site: siteUrl, url }) => {
  const origin = siteUrl?.origin ?? url.origin;
  const site = await getSite();
  const { entries: posts } = await getEmDashCollection('posts', {
    orderBy: { published_at: 'desc' },
    limit: 30,
  });

  const items = posts.map((post) => {
    const link = `${origin}/posts/${post.id}`;
    return [
      '    <item>',
      `      <title>${escape(post.data.title)}</title>`,
      `      <link>${link}</link>`,
      `      <guid isPermaLink="true">${link}</guid>`,
      post.data.publishedAt && `      <pubDate>${post.data.publishedAt.toUTCString()}</pubDate>`,
      post.data.excerpt && `      <description>${escape(post.data.excerpt)}</description>`,
      '    </item>',
    ]
      .filter(Boolean)
      .join('\n');
  });

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    '  <channel>',
    `    <title>${escape(site.title)}</title>`,
    `    <link>${origin}/</link>`,
    `    <description>${escape(site.tagline)}</description>`,
    `    <atom:link href="${origin}/rss.xml" rel="self" type="application/rss+xml" />`,
    ...items,
    '  </channel>',
    '</rss>',
    '',
  ].join('\n');

  return new Response(xml, {
    headers: { 'Content-Type': 'application/rss+xml; charset=utf-8', 'Cache-Control': 'public, max-age=600' },
  });
};
