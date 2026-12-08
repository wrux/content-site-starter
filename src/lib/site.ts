/**
 * Site-wide settings and navigation, read from EmDash (admin → Settings and
 * admin → Menus). Falls back to the defaults below before setup has run.
 */
import { getMenuWithCacheHint, getSiteSettingsWithCacheHint } from 'emdash';

export const SITE_DEFAULTS = {
  title: 'Content Site',
  tagline: 'A content website built with Astro and EmDash',
  locale: 'en',
} as const;

type AstroLike = { cache?: { enabled?: boolean; set: (hint: never) => void } };

/**
 * Settings and the primary menu in one call. Pass `Astro` so cache hints are
 * registered when Astro's route cache is enabled.
 */
export async function getSite(astro?: AstroLike) {
  const [settings, menu] = await Promise.all([
    getSiteSettingsWithCacheHint(),
    getMenuWithCacheHint('primary'),
  ]);
  if (astro?.cache?.enabled) {
    astro.cache.set(settings.cacheHint as never);
    astro.cache.set(menu.cacheHint as never);
  }

  const data = settings.data ?? {};
  return {
    title: data.title || SITE_DEFAULTS.title,
    tagline: data.tagline || SITE_DEFAULTS.tagline,
    logo: data.logo?.url ? { url: data.logo.url, alt: data.logo.alt } : null,
    url: data.url,
    menu: menu.data?.items ?? [],
  };
}

export type Site = Awaited<ReturnType<typeof getSite>>;
