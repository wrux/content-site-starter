# Content Site Starter

A batteries-included starting point for content websites — blogs, magazines, documentation hubs, marketing sites — built to be extended by **AI coding agents** as much as by people.

**Astro 7** · **EmDash CMS** · **Tailwind CSS 4** · **sigmx** · **Cloudflare Workers, D1 and R2**

- **A real CMS from minute one.** EmDash gives editors an admin at `/_emdash/admin` with drafts, revisions, scheduling, media, menus, taxonomies, search and SEO panels. Content lives in D1, media in R2.
- **Edit in place.** Every headline, paragraph, image and rich-text body on the site is wired for EmDash's edit mode: sign in, flip the toggle and click to edit.
- **Links that never break.** Buttons and menu items link to entries by id through a link-field plugin (in `plugins/link-field`), so renaming a page updates every link to it.
- **SEO plugin.** [SEO & Schema Markup](https://plugins.emdashcms.com/plugins/@moorage.dev/seo) adds one linked JSON-LD graph per page, robots rules, a Google preview panel, SEO checks and redirect management (admin → SEO).
- **Landing pages.** A `landing_pages` content type with a hero and composable sections (text, features, image and text, latest posts, questions, call to action). The homepage is one of them.
- **A designed baseline, not a blank page.** Tailwind utility classes on every element, OKLCH theme tokens with light and dark modes, Portable Text rendered through components you style with classes, and cross-document view transitions — re-skin it by changing a few variables.
- **Almost no client JavaScript.** Interactivity is [sigmx](https://sigmx.dev) attributes in the markup; the build ships only the plugins you use.
- **Found and shared.** Per-page meta, Open Graph, JSON-LD, breadcrumbs, sitemaps, RSS, `robots.txt` and `llms.txt`, all generated from content.
- **Agent-ready.** `AGENTS.md`, ten task-focused skills in `.agents/skills`, the EmDash docs MCP server pre-configured, and a `check` script that is the definition of done.

## Use this template

```bash
gh repo create my-site --template wrux/content-site-starter --private --clone
cd my-site
npm install
npm run setup -- --name my-site --url https://my-site.com --title "My Site" --tagline "Notes and essays"
npm run dev
```

Or click **Use this template** on GitHub. Requires Node.js 24 (see `.node-version`).

Open <http://localhost:4321/admin> (a shortcut to EmDash's admin at `/_emdash/admin`) and complete the setup wizard (or, in development, sign in instantly at `/_emdash/api/setup/dev-bypass?redirect=/_emdash/admin`). Setup applies `seed/seed.json`: posts, pages and landing pages, categories, tags, a primary menu and demo content, including a homepage built from sections.

To edit in place, stay signed in, open the site and switch on **Edit mode** in the toolbar at the bottom of the page. Text and images edit right on the page; sections open in the admin.

### Building with an agent

Point your agent at the repo and describe the site you want. It will read `AGENTS.md` (Claude Code loads it through `CLAUDE.md`), pick up the skills, and use the EmDash docs MCP server. Good first prompts:

- "Re-skin this for a coffee roastery: warm palette, a serif display face, logo in the header."
- "Add an `events` collection with date, venue and ticket link, with list and detail pages."
- "Add a newsletter signup to the footer that posts to an endpoint, without page reloads."

## Commands

| Command              | Action                                                                                                |
| :------------------- | :---------------------------------------------------------------------------------------------------- |
| `npm install`        | Install dependencies                                                                                  |
| `npm run setup`      | Write `EMDASH_ENCRYPTION_KEY` to `.env`; `--name`, `--url`, `--title`, `--tagline` rename the project |
| `npm run dev`        | Dev server at `localhost:4321`, with local D1 and R2 in `.wrangler/state`                             |
| `npm run build`      | Production build for Cloudflare in `dist/`                                                            |
| `npm run preview`    | Build, then serve the production bundle locally with Wrangler                                         |
| `npm run deploy`     | Build and deploy to Cloudflare                                                                        |
| `npm run check`      | Format check, type check and build (what CI runs)                                                     |
| `npm run format`     | Format with Prettier (Astro and Tailwind class sorting)                                               |
| `npm run typecheck`  | `astro check`                                                                                         |
| `npm run types`      | Regenerate collection types (`emdash-env.d.ts`) from a running site                                   |
| `npm run cf-typegen` | Regenerate binding types after editing `wrangler.jsonc`                                               |

## What's inside

```
.agents/skills/        Agent skills (also linked from .claude/skills)
seed/seed.json         Schema and demo content for a fresh database
plugins/link-field/    Local EmDash plugin: the link field widget (npm workspace)
scripts/setup.mjs      First-run setup and renaming
src/
  layouts/             BaseLayout (head, SEO, theme) and PageLayout (header, main, footer)
  components/          Button, SiteHeader, SiteFooter, ThemeToggle, PageHeader, PostCard, PostList
  components/landing/  Landing page hero and section components
  components/rich-text Portable Text renderer (RichText) and its block, list and mark components
  lib/                 site settings and menu, link resolving, edit mode, formatting helpers
  pages/               home, posts, post, pages, category, tag, search, 404, rss.xml, llms.txt, robots.txt
  styles/app.css       Tailwind and the theme (the only CSS file)
astro.config.mjs       Astro, EmDash and its plugins, sigmx, Tailwind, fonts
wrangler.jsonc         Worker and bindings
```

### Routes

| Route             | Source                                            |
| ----------------- | ------------------------------------------------- |
| `/`               | The `home` landing page                           |
| `/posts`          | All posts, cursor-paginated                       |
| `/posts/:slug`    | A post, with reading time, tags and related posts |
| `/:slug`          | A page (e.g. `/about`) or a landing page          |
| `/category/:slug` | Posts in a category                               |
| `/tag/:slug`      | Posts with a tag                                  |
| `/search?q=`      | Full-text search (works without JavaScript)       |
| `/rss.xml`        | RSS feed                                          |
| `/llms.txt`       | Site map for AI answer engines                    |
| `/sitemap.xml`    | Sitemaps (EmDash)                                 |
| `/_emdash/admin`  | The CMS                                           |

## Styling

Styling is Tailwind utility classes on elements. `src/styles/app.css` is the only stylesheet and holds just the theme: colours are OKLCH custom properties mapped to semantic Tailwind utilities (`bg-surface`, `text-muted`, `border-border`, `text-accent`), so dark mode needs no `dark:` variants in markup. Change `--hue-accent` to re-tint every link, button and focus ring. Fonts are self-hosted by Astro's font API (`astro.config.mjs → fonts`). Rich text from the CMS renders through `<RichText>` (`src/components/rich-text/`), where each block, list and mark is a small component with its own classes. See the `styling-the-site` skill.

## Interactivity

Behaviour is declared with [sigmx](https://sigmx.dev) attributes, and the build includes only the plugins the markup uses:

```html
<button
  data-signals="{ _copied: false }"
  data-on:click="@clipboard(location.href).then(() => $_copied = true)"
  data-text="$_copied ? 'Link copied' : 'Copy link'"
>
  Copy link
</button>
```

The header's mobile menu, scroll state and theme toggle are written the same way. Endpoints can answer sigmx requests with HTML fragments that are morphed into the page; see the `sigmx-interactivity` skill.

## Deploying

```bash
npx wrangler login
npx wrangler r2 bucket create <name>-media
npx wrangler secret put EMDASH_ENCRYPTION_KEY   # generate one with: npx emdash secrets generate
npm run deploy
```

The first deploy creates the D1 database and KV namespace; add their ids to `wrangler.jsonc`. Then open `/_emdash/admin` on the deployed site to create the admin account. Custom domains, previews and rollbacks are covered in the `deploying-to-cloudflare` skill. The bundle includes the EmDash admin and may need the Workers Paid plan.

## Credits

The EmDash skills in `.agents/skills/{building-emdash-site,creating-plugins,emdash-cli}` come from the [official EmDash templates](https://github.com/emdash-cms/templates) (MIT).

## Licence

[MIT](LICENSE)
