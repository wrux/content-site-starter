---
name: styling-the-site
description: Change how the site looks — colours, fonts, spacing, dark mode, layout, components and rich text from the CMS — with Tailwind CSS v4 utility classes and the theme in src/styles/app.css. Use for any visual or layout change, re-skinning the template for a new brand, or styling Portable Text.
---

# Styling the site

**Styling is Tailwind utility classes on elements.** The only stylesheet is `src/styles/app.css`, and it holds just the setup: the Tailwind import, the `dark:` variant, colour variables for light and dark, the `@theme` mapping (colours, fonts, `max-w-page`, `max-w-prose`, `section` spacing) and a few document defaults. There is no `tailwind.config.js`; Tailwind v4 is configured in CSS and wired in through `@tailwindcss/vite`.

## Rules

1. **Put classes on the element.** Don't add CSS files, `<style>` blocks, or `@apply`/`@utility` component classes. If a pattern repeats, make an Astro component that owns its classes (see `src/components/Button.astro`, `PostCard.astro`, `PageHeader.astro`).
2. **Semantic colours only:** `bg-bg`, `bg-surface`, `bg-surface-raised`, `text-fg`, `text-muted`, `border-border`, `border-border-strong`, `text-accent`, `bg-accent`, `hover:bg-accent-hover`, `bg-accent-soft`, `text-accent-fg`. They switch with the theme, so markup needs no `dark:` for colour. Don't use raw palette colours (`text-gray-600`, `bg-white`).
3. **A new colour** goes in `app.css` in three places: `:root` (light), `[data-theme='dark']`, and `@theme inline` (which creates the utility name).
4. **Re-tint with the hues.** `--hue-accent` and `--hue-neutral` drive the OKLCH palette and keep contrast roughly constant. Check contrast: 4.5:1 for body text, 3:1 for large text and UI.
5. **Type:** headings use `font-display font-semibold tracking-tight text-balance`; body is `font-sans` (set on `<html>`). Use Tailwind's sizes with responsive steps (`text-4xl sm:text-5xl`).
6. **Layout:** page width is `mx-auto w-full max-w-page px-5 sm:px-8`; reading width is `max-w-prose`; gaps between page sections are `mt-section`.
7. **Dark mode:** `<html data-theme>` is set before paint by the inline script in `BaseLayout.astro` (saved choice, else the OS). Use `dark:` only for what tokens can't express, such as swapping an icon (`ThemeToggle.astro`).
8. **Motion:** short transitions on colour, opacity and transform. Use `motion-safe:`/`motion-reduce:` for anything larger. Page-to-page fades come from `@view-transition` in `app.css`.

## Rich text (Portable Text)

Render CMS rich text with `<RichText value={entry.data.content} />` from `src/components/rich-text/`. It wraps EmDash's `<PortableText>` (keeping images, code blocks, embeds, tables, plugin blocks and inline editing) and swaps in components that carry their own classes:

| Component          | Renders                                   |
| ------------------ | ----------------------------------------- |
| `Block.astro`      | paragraphs, `h2`–`h4` (an `h1` in content becomes `h2`), single blockquotes |
| `Blockquote.astro` | multi-paragraph quotes (grouped by EmDash) |
| `List.astro`, `ListItem.astro` | bullet and numbered lists     |
| `Link.astro`, `Code.astro` | link and inline code marks        |

To change how rich text looks, edit the classes in those components. To restyle one page, pass `components` (merged over the defaults) or a `class` for the wrapper. To style a block type EmDash renders itself (image, table, code block…), add a component under `type:` in `RichText.astro`.

## Re-skinning for a new brand (checklist)

1. Set `--hue-accent` / `--hue-neutral` (or exact OKLCH values) in `app.css`, light and dark.
2. Pick fonts in `astro.config.mjs → fonts`; update the `<Font>` preloads in `BaseLayout.astro`.
3. Adjust shared components (`Button`, `PostCard`, `PageHeader`, `SiteHeader`, rich-text) for radius, weight and spacing.
4. Replace `public/favicon.svg` and the `theme-color` metas in `BaseLayout.astro`.
5. Upload a logo in the admin (Settings → Logo); `SiteHeader` uses it instead of the text title.
6. Check `/`, `/posts`, a post, `/about`, `/search?q=a` and the 404 page in light and dark, at 375px and 1280px wide.

## Gotchas

- Tailwind finds classes by scanning source. Classes built from strings at runtime (`` `text-${size}` ``) aren't found; write full class names, or map values to full names in an object.
- `max-w-prose` is 42rem here (`--container-prose`), not Tailwind's default 65ch.
- `prettier-plugin-tailwindcss` sorts classes; run `npm run format`. It may wrap inline elements onto several lines, adding visible spaces inside `<code>`/`<a>` text; keep those on one line with `<!-- prettier-ignore -->` (see `Code.astro`).
- EmDash's `LiveSearch` ships its own markup; it's themed through the `--emdash-search-*` variables at the end of `app.css`.
