---
name: verifying-changes
description: Check that a change actually works before calling it done — formatting, types, production build, the dev server, signing in to the local admin, and a visual pass in light/dark at phone and desktop widths, plus accessibility and performance checks. Use after any code, style or content-model change.
---

# Verifying changes

Run these in order; stop and fix at the first failure.

```bash
npm run format        # Prettier (Astro + Tailwind class sorting)
npm run typecheck     # astro check: TypeScript in .astro and .ts files
npm run build         # production build for Cloudflare
```

`npm run check` runs the read-only versions of all three (what CI runs).

## In the browser

1. `npm run dev` → http://localhost:4321. Local D1/R2 live in `.wrangler/state` (git-ignored).
2. A fresh local database needs setup: open `/_emdash/admin` and finish the wizard, or sign in as a local admin with `/_emdash/api/setup/dev-bypass?redirect=/_emdash/admin` (dev only). Setup applies `seed/seed.json`, including demo content.
3. Check every page type you touched, plus `/`, `/posts`, a post, `/about`, `/search?q=post` and a 404 (`/nope`).
4. For each: light and dark (theme toggle in the header), 375px and 1280px wide, keyboard only (Tab through: visible focus, logical order, Escape closes the mobile menu).
5. Open the browser console: no errors. sigmx reports numeric codes (`data-on: 5`); look them up at https://sigmx.dev/errors.json.

## Quality bar

- **Accessibility:** one `<h1>`; headings in order; links and buttons have names; images have alt text; text contrast ≥ 4.5:1; interactive targets ≥ 40px; nothing depends on hover alone.
- **Performance:** the LCP image is eager with `fetchpriority="high"`, others lazy; no new client JS bundles (behaviour is sigmx attributes); fonts come from Astro's font API; no layout shift from images (pass `width`/`height`).
- **SEO:** see `seo-and-discoverability` — view source and check title, description, canonical and JSON-LD.
- **Content edge cases:** empty lists, missing images and excerpts, very long titles, a post with no categories.

## When something fails

- Types for collections look stale → restart `npm run dev` (regenerates `emdash-env.d.ts`) or `npm run types`.
- Binding types are stale after editing `wrangler.jsonc` → `npm run cf-typegen`.
- "EMDASH_ENCRYPTION_KEY" errors → `npm run setup` writes one to `.env`.
- Schema changes don't show up → the seed only applies to a fresh database; see `adding-content-types`.
- Reset local data (destroys local content; ask first): stop the dev server and delete `.wrangler/state`.
