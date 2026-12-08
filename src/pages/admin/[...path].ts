/**
 * Friendly admin address: /admin and /admin/* redirect to EmDash's admin.
 *
 * EmDash serves its admin at the fixed path /_emdash/admin (the admin app,
 * its API calls and the edit-mode toolbar all assume it), so this is a
 * redirect rather than a second mount point.
 */
import type { APIRoute } from 'astro';

export const GET: APIRoute = ({ params, url }) => {
  const rest = params.path ? `/${params.path}` : '';
  return new Response(null, {
    status: 302,
    headers: { Location: `/_emdash/admin${rest}${url.search}` },
  });
};
