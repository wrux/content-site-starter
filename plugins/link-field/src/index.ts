/**
 * Link field for EmDash.
 *
 * EmDash has no field that links to "a page on this site or a web address":
 * `reference` fields target one collection and `url` fields store text that
 * goes stale when a slug changes. This native plugin adds a field widget for
 * `json` fields that stores either an entry reference ({ type: "entry",
 * collection, id }) or a URL ({ type: "url", url }), with optional link text.
 *
 * astro.config.mjs:
 *   emdash({ plugins: [linkFieldPlugin({ collections: ['pages', 'posts'] })] })
 *
 * Seed field:
 *   { "slug": "primary_link", "type": "json", "widget": "link-field:link",
 *     "options": { "collections": ["pages", "landing_pages"] } }
 */
import type { PluginDescriptor } from 'emdash';
import { definePlugin } from 'emdash';

const PLUGIN_ID = 'link-field';
const PLUGIN_VERSION = '0.1.0';

export interface LinkFieldPluginOptions {
  /** Collections editors can link to, in the order the picker searches them, with optional display names. */
  collections: Array<string | { slug: string; label: string }>;
}

export function createPlugin() {
  return definePlugin({
    id: PLUGIN_ID,
    version: PLUGIN_VERSION,
    admin: {
      entry: '@content-site/link-field/admin',
      fieldWidgets: [{ name: 'link', label: 'Link', fieldTypes: ['json'] }],
    },
  });
}

export default createPlugin;

/** Register in `emdash({ plugins: [...] })`. */
export function linkFieldPlugin(options: LinkFieldPluginOptions): PluginDescriptor {
  return {
    id: PLUGIN_ID,
    version: PLUGIN_VERSION,
    entrypoint: '@content-site/link-field',
    options: options as unknown as Record<string, unknown>,
    adminEntry: '@content-site/link-field/admin',
  };
}

export type { EntryLink, LinkFieldOptions, LinkValue, UrlLink } from './types';
export { isLinkValue } from './types';
