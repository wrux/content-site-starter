# Content Site Starter

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/wrux/content-site-starter)

A GitHub template for content websites (blogs, magazines, marketing sites, documentation hubs) with a full CMS, in-place editing and a designed baseline, built to be extended by AI coding agents.

**Stack:** Astro 7 (server-rendered) · EmDash CMS · Tailwind CSS 4 · sigmx · Cloudflare Workers, D1, R2, KV · TypeScript · Node 24 · npm

> **If you are an AI agent:** this README explains what the template is and how to start a project from it. Once the repository is cloned, `AGENTS.md` is the working guide (rules, file map, commands), and `.agents/skills/` holds task-specific instructions. Read `AGENTS.md` before changing code. Run `npm run check` before reporting work as done.

---

## 1. Create a project from this template

Pick one path.

### A. One click: GitHub repo and a live site on Cloudflare

Click **Deploy to Cloudflare** above. Cloudflare copies this repository to the user's GitHub or GitLab account, creates the D1 database, R2 bucket, KV namespace and Durable Object, asks for the `EMDASH_ENCRYPTION_KEY` secret, then builds and deploys with Workers Builds. Later pushes to the new repository deploy automatically.

- Generate the secret with `npx emdash secrets generate` (or `openssl rand -base64 32`).
- R2 must be enabled on the Cloudflare account (dashboard → R2) before deploying.
- Then open `https://<worker>.<account>.workers.dev/admin` to create the first admin account (passkey) and run setup, which loads the demo content.

### B. From the command line (local development first)

```bash
gh repo create my-site --template wrux/content-site-starter --private --clone
cd my-site
npm install
npm run setup -- --name my-site --url https://my-site.com --title "My Site" --tagline "Notes and essays"
npm run dev
```

Then open `http://localhost:4321/_emdash/api/setup/dev-bypass?redirect=/` (development only). It signs in as a local admin and, on a fresh database, applies `seed/seed.json`.

`npm run setup` flags (all optional, safe to re-run):

| Flag        | Effect                                                                                    |
| ----------- | ----------------------------------------------------------------------------------------- |
| (none)      | Writes a new `EMDASH_ENCRYPTION_KEY` to `.env` if there isn't one                         |
| `--name`    | Renames the package, Worker, D1 database and R2 bucket (`package.json`, `wrangler.jsonc`) |
| `--url`     | Sets the public site address (`DEFAULT_SITE` in `astro.config.mjs`, settings in the seed) |
| `--title`   | Site title in the seed                                                                    |
| `--tagline` | Site tagline in the seed                                                                  |

---

## 2. What you get

| Capability       | Details                                                                                                                                                           |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| CMS              | EmDash admin at `/admin` (redirects to `/_emdash/admin`): drafts, revisions, scheduling, media library, menus, taxonomies, full-text search, SEO panel per entry  |
| In-place editing | Every rendered field is wired for EmDash edit mode: text edits on the page, images open the media picker, rich text is an inline editor                           |
| Content model    | `posts`, `pages`, `landing_pages` (hero plus composable sections); categories and tags; a `primary` menu                                                          |
| Landing pages    | Six section types: text, features, image and text, latest posts, questions (FAQ), call to action. The `home` landing page is the homepage                         |
| Links            | A link field (local plugin `plugins/link-field`) stores entry ids, not URLs, so renaming a page updates every button and menu item that links to it               |
| SEO              | `@moorage/plugin-seo`: one linked JSON-LD graph per page, robots rules, Google preview panel, SEO checks, redirects. Plus RSS, sitemaps, `robots.txt`, `llms.txt` |
| Styling          | Tailwind CSS 4 utility classes on elements; one `app.css` with OKLCH theme tokens; light and dark modes; cross-document view transitions                          |
| Interactivity    | sigmx `data-*` attributes (menu, theme toggle, copy link); the build ships only the plugins used (7 on the starter pages); no React on public pages               |
| Hosting          | One Cloudflare Worker; pages render on request; content changes are live on publish with no rebuild                                                               |
| Agent support    | `AGENTS.md`, 10 skills in `.agents/skills/`, EmDash docs MCP server in `.mcp.json`, Claude Code permissions and launch config in `.claude/`                       |
| Quality gate     | `npm run check` = Prettier check + `astro check` + production build; GitHub Actions runs it on every push and pull request                                        |

---

## 3. Routes

| Route             | Renders                                                                   | Source                            |
| ----------------- | ------------------------------------------------------------------------- | --------------------------------- |
| `/`               | The landing page with slug `home` (falls back to latest posts if missing) | `src/pages/index.astro`           |
| `/:slug`          | A `pages` entry, else a `landing_pages` entry                             | `src/pages/[slug].astro`          |
| `/posts`          | All posts, cursor-paginated                                               | `src/pages/posts/index.astro`     |
| `/posts/:slug`    | A post with reading time, categories, tags and related posts              | `src/pages/posts/[slug].astro`    |
| `/category/:slug` | Posts in a category                                                       | `src/pages/category/[slug].astro` |
| `/tag/:slug`      | Posts with a tag                                                          | `src/pages/tag/[slug].astro`      |
| `/search?q=`      | Full-text search across posts, pages and landing pages (works without JS) | `src/pages/search.astro`          |
| `/rss.xml`        | RSS 2.0 feed of posts                                                     | `src/pages/rss.xml.ts`            |
| `/llms.txt`       | Site map for AI answer engines                                            | `src/pages/llms.txt.ts`           |
| `/robots.txt`     | Robots rules and sitemap pointer                                          | `src/pages/robots.txt.ts`         |
| `/sitemap.xml`    | Sitemap index                                                             | EmDash                            |
| `/admin/*`        | Redirect to `/_emdash/admin/*` (EmDash's admin path is fixed)             | `src/pages/admin/[...path].ts`    |
| `/_emdash/*`      | EmDash admin, API, media and MCP endpoint (`/_emdash/api/mcp`)            | EmDash                            |

---

## 4. Content model

Defined in `seed/seed.json` and applied to a fresh database by the setup wizard. After that the schema lives in the database: change it in the admin or with `npx emdash schema`. Editing the seed does not change an existing site.

| Collection      | URL             | Fields                                                                                                                    |
| --------------- | --------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `posts`         | `/posts/{slug}` | `title`, `featured_image` (image), `content` (Portable Text), `excerpt`; taxonomies `category`, `tag`                     |
| `pages`         | `/{slug}`       | `title`, `content` (Portable Text)                                                                                        |
| `landing_pages` | `/{slug}`       | `title` (headline), `eyebrow`, `intro`, `hero_image`, `primary_link`, `secondary_link` (link fields), `sections` (blocks) |

Section block types in `landing_pages.sections`: `rich_text`, `features`, `media_text`, `latest_posts`, `faq`, `cta`. Each has a component in `src/components/landing/sections/`. Types for every collection and block are generated into `emdash-env.d.ts` when `npm run dev` starts.

---

## 5. Project structure

```
.agents/skills/          Task instructions for agents (.claude/skills links here)
.claude/                 Claude Code launch config and command permissions
.github/workflows/ci.yml npm run check on push and pull request
plugins/link-field/      Local EmDash plugin (npm workspace): the link field widget
scripts/setup.mjs        First-run setup and renaming
seed/seed.json           Schema and demo content for a fresh database
src/
  components/            Button, ImagePlaceholder, PageHeader, PostCard, PostList, SiteHeader, SiteFooter, ThemeToggle
  components/landing/    LandingPage → LandingHero + Sections → sections/*Section.astro
  components/rich-text/  RichText: Portable Text renderer with Tailwind classes per block, list and mark
  layouts/               BaseLayout (head, SEO via EmDashHead, theme script), PageLayout (header, main, footer)
  lib/                   site.ts (settings, menu), links.ts (link resolving), edit.ts (edit mode), format.ts
  pages/                 Routes (see section 3)
  styles/app.css         Tailwind import and theme tokens; the only stylesheet
astro.config.mjs         Site URL, Cloudflare adapter, EmDash (D1, R2, plugins), sigmx, Tailwind, fonts
wrangler.jsonc           Worker name and bindings: DB (D1), MEDIA (R2), SESSION (KV), IMAGES, EMDASH_ROOMS (Durable Object), cron
emdash-env.d.ts          Generated content types (commit it)
AGENTS.md                Working guide for agents: rules, file map, commands, skills
```

---

## 6. Commands

| Command              | Does                                                                  |
| -------------------- | --------------------------------------------------------------------- |
| `npm run setup`      | First-run setup (see section 1)                                       |
| `npm run dev`        | Dev server on `localhost:4321` with local D1/R2 in `.wrangler/state`  |
| `npm run check`      | Format check, type check and production build. The definition of done |
| `npm run format`     | Prettier, including Astro files and Tailwind class sorting            |
| `npm run typecheck`  | `astro check`                                                         |
| `npm run build`      | Production build into `dist/`                                         |
| `npm run preview`    | Build, then serve the production bundle locally with Wrangler         |
| `npm run deploy`     | Build and deploy to Cloudflare (needs `npx wrangler login`)           |
| `npm run types`      | Regenerate `emdash-env.d.ts` from a running site                      |
| `npm run cf-typegen` | Regenerate `worker-configuration.d.ts` after editing `wrangler.jsonc` |

---

## 7. Common tasks and where to start

| Task                                                | Read first                                         | Main files                                                        |
| --------------------------------------------------- | -------------------------------------------------- | ----------------------------------------------------------------- |
| Re-brand: colours, fonts, logo                      | `.agents/skills/styling-the-site`                  | `src/styles/app.css`, `astro.config.mjs` (fonts)                  |
| Add a content type (events, projects, products)     | `.agents/skills/adding-content-types`              | `seed/seed.json`, `src/pages/<type>/`                             |
| Add a landing page section type                     | `.agents/skills/landing-pages-and-editing`         | `seed/seed.json` (`blockTypes`), `src/components/landing/`        |
| Link to content                                     | `.agents/skills/landing-pages-and-editing` → Links | `json` field with `widget: "link-field:link"`, `src/lib/links.ts` |
| Add interactivity (tabs, dialogs, forms, live data) | `.agents/skills/sigmx-interactivity`               | `data-*` attributes in markup; `src/pages/api/*` endpoints        |
| Change SEO, structured data or feeds                | `.agents/skills/seo-and-discoverability`           | `src/layouts/BaseLayout.astro`, `src/pages/*.ts`                  |
| Query or render content, menus, widgets             | `.agents/skills/building-emdash-site`              | `src/lib/`, `src/pages/`                                          |
| Manage content from the terminal                    | `.agents/skills/emdash-cli`                        | `npx emdash …`                                                    |
| Write an EmDash plugin                              | `.agents/skills/creating-plugins`                  | `plugins/`                                                        |
| Deploy, domains, secrets                            | `.agents/skills/deploying-to-cloudflare`           | `wrangler.jsonc`                                                  |
| Check work                                          | `.agents/skills/verifying-changes`                 | `npm run check`, browser                                          |

---

## 8. Rules that keep the template working

1. **Pages render on request** (`output: 'server'`). Do not add `getStaticPaths()` for CMS content.
2. **Styling is Tailwind utility classes on elements.** No new CSS files, `<style>` blocks or `@apply` classes. Use semantic colours (`bg-surface`, `text-muted`, `border-border`, `text-accent`). New tokens go in `src/styles/app.css`. Repeated UI becomes an Astro component.
3. **Rich text renders through `<RichText>`** from `src/components/rich-text/`, never EmDash's `<PortableText>` directly.
4. **Every rendered CMS field is editable in place:** spread `{...entry.edit.<field>}` on the element that shows it. Show `<ImagePlaceholder>` for empty images only when `isEditing(entry)`.
5. **Links to content are references, not typed URLs:** link fields plus `resolveLink()`, and entry items in menus.
6. **Behaviour is sigmx attributes.** No `<script>` for UI and no React islands on public pages (React is only for the EmDash admin).
7. **Metadata comes from the layout.** Pass `title`, `description` and `content` to `PageLayout`; never hand-write `<meta>` tags or JSON-LD.
8. **Image fields are objects:** render with `<Image image={…} />` from `emdash/ui`.
9. **`entry.id` is the slug** (for URLs); **`entry.data.id` is the database id** (for API calls and the layout's `content.id`).
10. **Never commit secrets** (`.env`, `.dev.vars`) or local state (`.wrangler/`, `.emdash/`).
11. **Commits are one-line [Conventional Commits](https://www.conventionalcommits.org)** (`feat(scope): summary`) with no body, and **never attribute the agent**: no `Co-Authored-By` trailers, "Generated with" lines or model names in commits, pull requests or files.

---

## 9. Known limits

- **Section links are typed URLs.** EmDash block fields can't be JSON fields or use widgets, so the `media_text` and `cta` sections keep `url` fields. EmDash adds a 301 redirect when a slug changes, so they don't break outright.
- **Admin path is fixed** at `/_emdash/admin`; `/admin` is a redirect.
- **Worker size:** the bundle includes the EmDash admin and may exceed the Workers Free plan's size limit; use Workers Paid if a deploy is rejected for size. Sandboxed EmDash plugins (Worker Loader) also need Workers Paid; this template runs its plugins in-process.
- **Seed changes apply only to a fresh database.** On an existing site, change the schema in the admin or with the EmDash CLI.
- **Inline rich-text editor in dev:** if it renders blank with "Adding different instances of a keyed plugin", delete `node_modules/.vite` and restart; keep the `optimizeDeps.include` list in `astro.config.mjs`.

---

## 10. Documentation

| Topic        | Source                                                                                                                                             |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| EmDash       | `https://docs.emdashcms.com`; MCP docs server `https://docs.emdashcms.com/mcp` (configured in `.mcp.json`, `.cursor/mcp.json`, `.vscode/mcp.json`) |
| sigmx        | `https://sigmx.dev/llms-small.txt` (docs and plugin reference in one file); any docs page as Markdown by replacing its trailing `/` with `.md`     |
| Astro        | `https://docs.astro.build`                                                                                                                         |
| Tailwind CSS | `https://tailwindcss.com/docs`                                                                                                                     |
| Cloudflare   | `https://developers.cloudflare.com/workers/`                                                                                                       |
| SEO plugin   | `https://plugins.emdashcms.com/plugins/@moorage.dev/seo`                                                                                           |

The EmDash skills `building-emdash-site`, `creating-plugins` and `emdash-cli` come from the [official EmDash templates](https://github.com/emdash-cms/templates) (MIT).

## Licence

[MIT](LICENSE)
