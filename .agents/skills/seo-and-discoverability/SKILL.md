---
name: seo-and-discoverability
description: Get pages found and shared well — titles, meta descriptions, canonical URLs, Open Graph and share images, JSON-LD structured data, breadcrumbs, noindex, sitemaps, robots.txt, RSS and llms.txt for AI answer engines. Use when adding a page type, fixing how links preview, or auditing SEO.
---

# SEO and discoverability

## How metadata is produced

`BaseLayout.astro` builds an EmDash page context (`createPublicPageContext`) and renders `<EmDashHead page={page} />`, which writes:

- `<meta name="description">`, canonical, robots
- Open Graph and Twitter Card tags
- JSON-LD (`WebSite`, `BlogPosting` for articles, `BreadcrumbList` when `breadcrumbs` is passed)
- anything EmDash plugins contribute

When a page passes `content={{ collection, id, slug }}`, the entry's **SEO panel** (admin → entry → SEO) overrides title, description, image, canonical and noindex automatically. So: **don't add your own `<meta>` / OG tags or an SEO library** — pass props to the layout.

### SEO plugin

[SEO & Schema Markup](https://plugins.emdashcms.com/plugins/@moorage.dev/seo) (`@moorage/plugin-seo`, registered in `astro.config.mjs`) hooks into `EmDashHead`:

- replaces EmDash's single JSON-LD object with one linked graph per page (Organization or Person, WebSite, WebPage, BreadcrumbList, BlogPosting with authors);
- writes the robots tag (`max-image-preview:large` etc.; per-collection noindex);
- adds admin → **SEO** (pages to fix, redirects, who the site is for) and a **Google preview** panel in the entry editor.

Use one schema plugin at a time. For custom schema on one entry, add a `json` field named `json_ld` to the collection. It runs in-process; on Workers Paid it can move to `sandboxed: [seo]` with `sandboxRunner: sandbox()` and a `worker_loaders` binding.

### Layout props (`PageLayout` / `BaseLayout`)

| Prop          | Use                                                                              |
| ------------- | -------------------------------------------------------------------------------- |
| `title`       | The page's own title; `· Site name` is appended. Aim for ≤ 60 chars total.         |
| `description` | 1–2 sentences, clipped to ~155 chars. Defaults to the site tagline.              |
| `image`       | Absolute URL, ideally 1200×630.                                                  |
| `canonical`   | Only when it differs from the page URL (defaults to `site` + path).              |
| `content`     | The entry rendered on this page — enables the SEO panel and plugin hooks.        |
| `pageType`    | `article` for posts; `website` otherwise.                                        |
| `articleMeta` | `publishedTime`, `modifiedTime`, `author` (ISO strings).                         |
| `breadcrumbs` | `[{ name, url }]` root-first (absolute URLs). `[]` on the homepage.              |
| `noindex`     | Search results, paginated pages (`?cursor=`), 404, thank-you pages.              |

Detail pages use `getSeoMeta(entry, { siteTitle, siteUrl, path })` from `emdash` to prefer SEO-panel values; copy `src/pages/posts/[slug].astro`.

## Site-wide files

| URL                              | Source                                 |
| -------------------------------- | -------------------------------------- |
| `/sitemap.xml` (+ per collection) | EmDash, from collections with a `urlPattern` |
| `/robots.txt`                    | `src/pages/robots.txt.ts`              |
| `/rss.xml`                       | `src/pages/rss.xml.ts`                 |
| `/llms.txt`                      | `src/pages/llms.txt.ts`                |

All use `Astro.site` from `astro.config.mjs` (`SITE`). **Set the real domain** (`npm run setup -- --url https://…` or `SITE_URL`) before launch, and set the same URL in admin → Settings.

## Checklist for a new page type

- [ ] Unique, descriptive `title` and `description`
- [ ] One `<h1>`; headings in order
- [ ] `content` passed for CMS-backed pages; `breadcrumbs` for anything below the homepage
- [ ] Images have alt text (decorative ones `alt=""`); the LCP image is `loading="eager"` + `fetchpriority="high"`
- [ ] Listed in `llms.txt.ts`; searchable if relevant; reachable from a menu or list
- [ ] `noindex` on non-canonical variants (pagination, filters, search)
- [ ] View source in dev and check the `<head>`; validate JSON-LD at https://validator.schema.org

## Staging

If admin → Settings marks the site as staging, EmDash adds `noindex, nofollow` to every page. Turn it off at launch.
