---
name: adding-content-types
description: Add a new kind of content end to end — a collection (e.g. events, projects, recipes) or field, its seed schema, generated types, list and detail pages, cards, navigation, search, RSS/llms.txt and SEO. Use when the site needs a new section or a new field on existing content.
---

# Adding a content type, end to end

EmDash keeps the **schema in the database**, not in code. `seed/seed.json` describes the schema and demo content that a fresh database starts with. Read `building-emdash-site` → `references/schema-and-seed.md` for every field type and option.

## Steps

1. **Define the collection in `seed/seed.json`** (`collections[]`): `slug` (plural, snake_case), `label`, `labelSingular`, `urlPattern` (e.g. `/events/{slug}`), `supports` (`drafts`, `revisions`, `preview`, `search`, `seo`), and `fields`. Mark text fields `searchable: true` to include them in search. Add one or two demo entries under `content.<slug>`.
2. **Apply it to your local database.** On a fresh database the setup wizard applies the seed. On an existing one, add the collection in the admin (Content Types) or with the CLI (`npx emdash schema --help`); see the `emdash-cli` skill. Never assume editing the seed changes an existing database.
3. **Regenerate types:** start `npm run dev` (it regenerates `emdash-env.d.ts`), or `npm run types` against a running site. Commit `emdash-env.d.ts`.
4. **Pages:**
   - List: `src/pages/<slug>/index.astro` — copy `src/pages/posts/index.astro` (cursor pagination, `noindex` on later pages).
   - Detail: `src/pages/<slug>/[slug].astro` — copy `src/pages/posts/[slug].astro`. Keep: `decodeSlug`, `Astro.rewrite('/404')` for misses, `Astro.cache.set(cacheHint)`, `getSeoMeta`, and pass `content={{ collection, id: entry.data.id, slug }}` to the layout so the SEO panel and plugins apply.
   - Spread `entry.edit.<field>` on elements that render a field, so visual editing works. Render rich-text fields with `<RichText>` from `src/components/rich-text`.
5. **Card component** if it appears in lists: copy `PostCard.astro`.
6. **Discoverability:**
   - Add it to `src/pages/llms.txt.ts`.
   - Add it to the search page's `collections` (and `LiveSearch` in `SiteHeader.astro`) if it should be searchable.
   - RSS (`src/pages/rss.xml.ts`) is posts-only by default; add it only if readers would subscribe to it.
   - EmDash's `/sitemap.xml` includes collections with a `urlPattern` automatically.
7. **Navigation:** add a menu item to `seed/seed.json → menus` for new sites, and in the admin (Menus) for existing ones.
8. **Verify** with the `verifying-changes` skill.

## Gotchas

- `entry.id` is the slug (URLs); `entry.data.id` is the database ULID (API calls, `content.id`).
- Image fields are objects: render them with `<Image image={…} />` from `emdash/ui`, never `<img src={field}>`.
- Taxonomy names in queries must match the seed's `name` exactly (`category`, not `categories`).
- Pages are server-rendered (`output: 'server'`). Don't add `getStaticPaths()` for CMS content.
- A new top-level route like `src/pages/events/` takes precedence over `[slug].astro`; don't create a page in the `pages` collection with the same slug.
