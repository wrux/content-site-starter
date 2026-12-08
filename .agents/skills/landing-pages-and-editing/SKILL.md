---
name: landing-pages-and-editing
description: Build and extend landing pages (the homepage, /services, /pricing…) from sections, add new section types, and keep every page editable in place with EmDash's visual editing (edit mode). Use when adding a section type, a landing page feature, or any component that renders CMS fields.
---

# Landing pages and edit mode

## Landing pages

The `landing_pages` collection (see `seed/seed.json`) is for marketing-style pages composed from sections. The landing page with the slug `home` is the homepage (`src/pages/index.astro`); others are served at `/<slug>` by `src/pages/[slug].astro` (a `pages` entry with the same slug wins).

| Field                              | Type     | Rendered by                       |
| ---------------------------------- | -------- | --------------------------------- |
| `title` (the headline), `eyebrow`, `intro` | string / text | `LandingHero.astro`     |
| `hero_image`                       | image    | `LandingHero.astro`               |
| `primary_link`, `secondary_link`  | json, `link-field:link` widget | `LandingHero.astro` buttons, via `resolveLink()` |
| `sections`                         | blocks   | `Sections.astro` → `sections/*.astro` |

Section types (`blockTypes` in the seed) and their components in `src/components/landing/sections/`:

| Block type     | Component                 | Fields                                             |
| -------------- | ------------------------- | -------------------------------------------------- |
| `rich_text`    | `RichTextSection.astro`   | heading, body (Portable Text)                      |
| `features`     | `FeaturesSection.astro`   | heading, intro, items[] (title, body)              |
| `media_text`   | `MediaTextSection.astro`  | heading, body, image, image_position, link         |
| `latest_posts` | `LatestPostsSection.astro`| heading, count                                     |
| `faq`          | `FaqSection.astro`        | heading, items[] (question, answer)                |
| `cta`          | `CtaSection.astro`        | heading, body, button label and URL                |

Types for every block are generated into `emdash-env.d.ts` (`LandingPageSections…Block`).

### Adding a section type

1. Add a block type to `seed/seed.json → blockTypes` (`slug`, `label`, `currentVersion: 1`, `versions[0].fields`) and its slug to the `sections` field's `validation.allowedTypes`. Block fields can be string, text, url, number, integer, boolean, datetime, select (`validation.options`), multiSelect, portableText, image, file and repeater (`validation.subFields`); not references or nested blocks.
2. Apply it to an existing database through the admin (Block types) or CLI — the seed only applies to a fresh database.
3. Restart `npm run dev` to regenerate `emdash-env.d.ts`.
4. Write `src/components/landing/sections/<Name>Section.astro` taking `block: LandingPageSections<Name>Block`. Use `SectionHeading` for heading + intro, `RichText` for Portable Text, `Image` from `emdash/ui` for images, `Button` for links styled as buttons.
5. Register it in the `components` map in `Sections.astro` (`satisfies` makes TypeScript flag a missing type).
6. Add an example to the `home` landing page in the seed so new projects show it.

Changing a block type's fields in a breaking way creates a new version: see `building-emdash-site` → `references/schema-and-seed.md` → Block types.

## Links

Never ask editors to type a URL for content on the site. Use a link field:

```json
{ "slug": "cta_link", "label": "Button", "type": "json", "widget": "link-field:link",
  "options": { "collections": ["pages", "landing_pages"], "label": true } }
```

The widget (local plugin in `plugins/link-field`) stores `{ type: "entry", collection, id, label?, newTab? }` or `{ type: "url", url, label?, newTab? }`. Render it with `resolveLink(value)` from `src/lib/links.ts`, which looks the entry up by id and builds its URL from the collection's `urlPattern`; it returns `null` for missing or unpublished entries, so render nothing then. In seed content, reference a seeded entry with `"id": "$ref:<seed id>"`. Menus link to entries with `{ "type": "page", "collection": "pages", "ref": "<seed id>" }`.

**Limit:** EmDash block (section) fields can't be `json` or use widgets, so link fields only work as top-level fields. Section types that need a link (`media_text`, `cta`) still use `url` fields; EmDash adds a 301 when a slug changes, so they don't break outright.

## Edit mode (visual editing)

Signed-in editors get the EmDash toolbar on the site; with **Edit mode** on, every element carrying a field's edit attributes is outlined and clickable:

| Field kind            | Clicking it                                  |
| --------------------- | -------------------------------------------- |
| string, text          | edits the text in place                      |
| image                 | opens the media picker in place              |
| portableText          | is already an inline rich-text editor        |
| blocks, json (links), url, others | opens the entry in the admin at that field |

### Rules

- **Spread `{...entry.edit.<field>}` on the element that renders the field** — the heading for a title, the wrapper of an `<Image>`, the wrapper of `<RichText>`. Outside edit mode it spreads to nothing.
- Put it on the element whose text *is* the value (no extra text inside), or in-place edits will save the wrong text.
- Components that render an entry's fields take the entry (or `titleAttrs`-style props) so they can spread edit attributes; see `PostCard`, `PageHeader`, `LandingHero`.
- Sections are annotated as a whole with the `sections` field (`Sections.astro`); fields inside blocks are edited in the admin.
- Empty images: when `isEditing(entry)` (`src/lib/edit.ts`), render `<ImagePlaceholder {...entry.edit.<image_field>} />` so editors can add one. Never show placeholders to visitors.
- Rich text in edit mode is EmDash's TipTap editor, not our components. `RichText.astro`'s `editorClasses` mirror the published styles onto it; update both when restyling rich text.
- Pass `content={{ collection, id: entry.data.id, slug }}` to the layout so the toolbar knows the entry (status, "Open in admin").

### Testing it

1. `npm run dev`, then sign in: `/_emdash/api/setup/dev-bypass?redirect=/`.
2. Turn on **Edit mode** in the toolbar at the bottom of the page.
3. Click a headline (edits in place; Escape cancels), an image or placeholder (media picker), rich text (inline editor) and a section (opens the admin).
4. Check a signed-out request has no `data-emdash-ref` attributes: `curl -s localhost:4321/ | grep -c data-emdash-ref` → `0`.

If the inline rich-text editor is blank with "Adding different instances of a keyed plugin" in the console, Vite has bundled ProseMirror twice: keep the `optimizeDeps.include` list in `astro.config.mjs`, then restart dev after deleting `node_modules/.vite`.
