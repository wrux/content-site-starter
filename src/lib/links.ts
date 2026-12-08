/**
 * Turns a link field value (plugins/link-field) into an href.
 *
 * Entry links are stored by id and resolved on every render, using the
 * collection's `urlPattern` (admin → Content types), so renaming a page or
 * changing a collection's URLs never breaks a link. A link to an entry that is
 * deleted or no longer published resolves to null: render nothing for it.
 */
import { isLinkValue, type LinkValue } from '@content-site/link-field/types';
import { getCollectionInfo, getEmDashEntry } from 'emdash';

/** The landing page served at `/` (see src/pages/index.astro). */
export const HOME_SLUG = 'home';

export interface ResolvedLink {
  href: string;
  label?: string;
  newTab: boolean;
  /** True for links to other websites. */
  external: boolean;
}

/** The public path of an entry, from its collection's urlPattern. */
export async function entryPath(collection: string, slug: string): Promise<string | null> {
  if (collection === 'landing_pages' && slug === HOME_SLUG) return '/';
  const info = await getCollectionInfo(collection);
  const pattern = info?.urlPattern;
  if (!pattern) return null;
  return pattern.replace('{slug}', encodeURIComponent(slug));
}

export async function resolveLink(value: unknown): Promise<ResolvedLink | null> {
  if (!isLinkValue(value)) return null;
  const link: LinkValue = value;
  const newTab = Boolean(link.newTab);

  if (link.type === 'url') {
    const href = link.url.trim();
    if (!/^(https?:|mailto:|tel:|\/|#)/i.test(href)) return null;
    return { href, label: link.label, newTab, external: /^https?:/i.test(href) };
  }

  // Visitors only get published entries; editors in preview or edit mode also get drafts.
  const { entry } = await getEmDashEntry(link.collection, link.id);
  if (!entry) return null;
  const href = await entryPath(link.collection, entry.id);
  if (!href) return null;
  const title = (entry.data as { title?: string }).title;
  return { href, label: link.label || title, newTab, external: false };
}
