// @ts-check
import cloudflare from '@astrojs/cloudflare';
import react from '@astrojs/react';
import { d1, r2 } from '@emdash-cms/cloudflare';
import sigmx from '@sigmx/astro';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig, fontProviders } from 'astro/config';
import { linkFieldPlugin } from '@content-site/link-field';
import seo from '@moorage/plugin-seo';
import emdash from 'emdash/astro';

/**
 * The public address of the site, for canonical URLs, sitemaps, llms.txt and
 * robots.txt. `npm run setup -- --url https://example.com` sets DEFAULT_SITE;
 * a `SITE_URL` environment variable at build time overrides it. While unset
 * (e.g. a fresh deploy on *.workers.dev), pages use the address they were
 * requested at.
 */
const DEFAULT_SITE = undefined;
const SITE = process.env.SITE_URL || DEFAULT_SITE;

// https://astro.build/config
export default defineConfig({
  site: SITE,
  // EmDash serves content through live collections, so pages render on
  // request in the Worker. See .agents/skills/building-emdash-site.
  output: 'server',
  adapter: cloudflare(),
  trailingSlash: 'never',
  image: {
    layout: 'constrained',
    responsiveStyles: true,
  },
  integrations: [
    // React is used by the EmDash admin UI only; public pages ship no React.
    react(),
    // Browser behaviour is written as data-* attributes in the markup.
    // `auto` scans src/ and ships only the plugins the markup uses.
    sigmx({ plugins: 'auto' }),
    emdash({
      // Bindings are declared in wrangler.jsonc.
      database: d1({ binding: 'DB', session: 'auto', coalesce: true }),
      storage: r2({ binding: 'MEDIA' }),
      plugins: [
        // Link fields: pick a page on this site (stored by id) or a web address.
        // Local package in plugins/link-field.
        linkFieldPlugin({ collections: ['landing_pages', 'pages', 'posts'] }),
        // SEO & Schema Markup (admin → SEO): one linked JSON-LD graph per page,
        // robots rules, a Google preview panel, SEO checks and redirects.
        // Runs in-process; with Workers Paid it can move to `sandboxed`.
        seo,
      ],
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
    optimizeDeps: {
      // Pre-bundle EmDash's inline (edit-mode) rich-text editor in one pass.
      // Discovered lazily, its TipTap/ProseMirror deps are bundled twice and
      // the editor fails with "Adding different instances of a keyed plugin".
      include: [
        'emdash > @tiptap/core',
        'emdash > @tiptap/react',
        'emdash > @tiptap/react/menus',
        'emdash > @tiptap/pm/commands',
        'emdash > @tiptap/pm/model',
        'emdash > @tiptap/pm/schema-list',
        'emdash > @tiptap/pm/state',
        'emdash > @tiptap/pm/transform',
        'emdash > @tiptap/extension-code-block-lowlight',
        'emdash > @tiptap/extension-placeholder',
        'emdash > @tiptap/extension-typography',
        'emdash > @tiptap/suggestion',
        'emdash > @floating-ui/react',
        'emdash > @phosphor-icons/react',
        'emdash > lowlight',
      ],
    },
  },
  // Self-hosted at build time by Astro's font API: no third-party request at
  // runtime. Swap the families here; the CSS reads the variables.
  fonts: [
    {
      provider: fontProviders.google(),
      name: 'Inter',
      cssVariable: '--font-inter',
      weights: ['400 700'],
      styles: ['normal', 'italic'],
      subsets: ['latin'],
      fallbacks: ['ui-sans-serif', 'system-ui', 'sans-serif'],
    },
    {
      provider: fontProviders.google(),
      name: 'Fraunces',
      cssVariable: '--font-fraunces',
      weights: ['500 800'],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['ui-serif', 'Georgia', 'serif'],
    },
  ],
  devToolbar: { enabled: false },
});
