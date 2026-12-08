---
name: sigmx-interactivity
description: Add browser interactivity (menus, toggles, tabs, copy buttons, live search, forms that submit without reload, server-pushed updates) with sigmx data-* attributes and @sigmx/astro server helpers. Use instead of writing <script> tags, React islands or event-listener JavaScript on public pages.
---

# Interactivity with sigmx

[sigmx](https://sigmx.dev) is a tiny hypermedia runtime: state lives in signals declared in markup, behaviour is `data-*` attributes, and the server can answer with HTML that is morphed into the page. The Astro integration (`sigmx({ plugins: 'auto' })` in `astro.config.mjs`) injects the client on every page and **ships only the plugins your markup uses** (the build log prints them: `[sigmx] auto: 7 plugins …`).

**Docs for agents:** fetch `https://sigmx.dev/llms-small.txt` (docs + plugin reference in one file) when you need a plugin you haven't used here. Any docs page is available as Markdown by swapping its trailing slash for `.md`. Runtime errors are numeric codes, looked up at `https://sigmx.dev/errors.json`.

## Syntax

`data-<plugin>[:key][__modifier.arg]="expression"`. Expressions are plain JavaScript; `$name` is a signal, `@name()` an action, `evt` the event and `el` the element.

```html
<div data-signals="{ _open: false, count: 0 }">
  <button data-on:click="$_open = !$_open" data-attr:aria-expanded="$_open ? 'true' : 'false'">Menu</button>
  <nav hidden data-attr:hidden="!$_open">…</nav>
  <button data-on:click="$count++">Clicked <b data-text="$count">0</b> times</button>
</div>
```

- Signals whose name starts with `_` are local: never sent to the server. Use `_` for UI state.
- `data-attr:x` with `false`/`null`/`undefined` removes the attribute — ideal for `hidden`, `disabled`, `aria-*`.
- Render the no-JS state on the server (e.g. `hidden`, `aria-expanded="false"`) so the page is correct before sigmx boots.
- Modifiers: `__window`, `__outside`, `__debounce.300ms`, `__throttle`, `__once`, `__passive`, `__prevent`.

## Patterns already in this repo (copy them)

| Pattern                                   | Where                                         |
| ----------------------------------------- | --------------------------------------------- |
| Mobile menu, Escape to close, close on link click | `src/components/SiteHeader.astro`     |
| Header state on scroll (`data-class`)     | `src/components/SiteHeader.astro`             |
| Theme toggle that writes `<html data-theme>` | `src/components/ThemeToggle.astro`         |
| Copy link with confirmation (`@clipboard`) | `src/pages/posts/[slug].astro`               |

## Talking to the server

Pages are server-rendered on Cloudflare Workers, so endpoints work out of the box. Return HTML whose top-level elements have ids; sigmx morphs them in by id and keeps focus, typed input and scroll.

```ts
// src/pages/api/subscribe.ts
import type { APIRoute } from 'astro';
import { html, readSignals } from '@sigmx/astro/server';

export const POST: APIRoute = async ({ request }) => {
  const { email } = await readSignals(request);
  // …store it…
  return html(`<p id="subscribe-status">Thanks, ${String(email).replace(/[<>&"]/g, '')} is on the list.</p>`);
};
```

```html
<form data-signals="{ email: '' }" data-on:submit__prevent="@post('/api/subscribe')" data-indicator:_sending>
  <input type="email" data-bind:email required />
  <button data-attr:disabled="$_sending">Subscribe</button>
  <p id="subscribe-status"></p>
</form>
```

- Render Astro components to a string for a response with `experimental_AstroContainer` (`astro/container`).
- `json({...})` merges signals; `sse(...)` / `sseStream(async (s) => …)` push several patches or progress over time.
- Validate input: `readSignals(request, schema)` accepts any Standard Schema validator (Zod, Valibot…). Escape anything you echo into HTML.

## Rules

- No hand-written `<script>` for behaviour that a sigmx attribute can do. Inline scripts are reserved for pre-paint work (the theme script in `BaseLayout`).
- Don't add React/Preact islands to public pages; React is only there for the EmDash admin.
- Keep expressions short. If an expression grows past one line, move the logic into a custom plugin (`entrypoint: '/src/sigmx.ts'` option; see the docs page "SDKs → Astro").
- Class names toggled with `data-class:name` must also appear somewhere Tailwind can see them, or use a `[&.name]:` arbitrary variant on the element (see the header).
- Accessibility is still your job: keep `aria-expanded`, `aria-controls`, focus order and Escape-to-close in step with the signal.
