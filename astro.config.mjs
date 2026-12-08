// @ts-check
import cloudflare from '@astrojs/cloudflare';
import react from '@astrojs/react';
import { d1, r2 } from '@emdash-cms/cloudflare';
import sigmx from '@sigmx/astro';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig, fontProviders } from 'astro/config';
import emdash from 'emdash/astro';

/**
 * The public address of the site. Used for canonical URLs, sitemaps,
 * llms.txt and robots.txt. `npm run setup -- --url https://example.com`
 * rewrites it; `SITE_URL` overrides it for a one-off build.
 */
const SITE = process.env.SITE_URL ?? 'https://example.com';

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
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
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
