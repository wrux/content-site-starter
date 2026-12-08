---
name: deploying-to-cloudflare
description: Deploy the site to Cloudflare Workers with D1 (database), R2 (media), KV (sessions) and Images — first deploy, binding ids, secrets, custom domains, previews and rollbacks. Use when shipping the site, changing wrangler.jsonc, or debugging a production-only problem.
---

# Deploying to Cloudflare

The site is one Worker (`src/worker.ts` re-exports EmDash's worker, which wraps Astro and adds the cron handler and Durable Objects). Bindings are declared in `wrangler.jsonc`:

| Binding        | Service          | Purpose                                   |
| -------------- | ---------------- | ----------------------------------------- |
| `DB`           | D1               | EmDash schema and content                 |
| `MEDIA`        | R2               | Uploaded media                            |
| `SESSION`      | KV               | Astro sessions (admin sign-in)            |
| `IMAGES`       | Images           | Resizing for `<Image>`                    |
| `EMDASH_ROOMS` | Durable Objects  | Co-editing                                |
| cron `* * * * *` | Triggers       | Scheduled publishing, maintenance         |

**Only deploy when the user asks.** Deploys and secret changes affect a live site and their Cloudflare account.

## Deploy to Cloudflare button

The README's button (`https://deploy.workers.cloudflare.com/?url=<public repo URL>`) copies the repository to the user's GitHub/GitLab, provisions the bindings in `wrangler.jsonc` (D1, R2, KV, Durable Object), asks for the secrets listed in `.env.example` (descriptions come from `package.json → cloudflare.bindings`), and builds with Workers Builds using the `build` and `deploy` scripts. Keep these working for it:

- The app stays at the repository root (Cloudflare only partly supports monorepos; `plugins/*` is fine because it's inside the root).
- Bindings in `wrangler.jsonc` keep default names and no ids in the template.
- Every required secret has a line in `.env.example` and a description in `package.json → cloudflare.bindings`.
- The site URL is unset by default (`DEFAULT_SITE` in `astro.config.mjs`), so a fresh `*.workers.dev` deploy uses its own address. Set `SITE_URL` as a build variable in Workers Builds, or run `npm run setup -- --url`, once there is a real domain.

## First deploy from the command line

1. `npm run setup -- --name <project-name> --url https://<domain>` (renames the Worker, database and bucket; sets the site URL).
2. `npx wrangler login`.
3. Enable R2 on the account (dashboard), then `npx wrangler r2 bucket create <project-name>-media`.
4. Set the encryption key in production (a new one, not the local `.env` value):
   `npx emdash secrets generate` then `npx wrangler secret put EMDASH_ENCRYPTION_KEY`.
5. `npm run deploy`. Wrangler creates the D1 database and KV namespace on first deploy; **copy their ids into `wrangler.jsonc`** (`database_id`, KV `id`) and commit, so later deploys reuse them.
6. Open `https://<worker>.workers.dev/_emdash/admin`, create the admin account (passkey) and run the setup wizard, which applies `seed/seed.json`.
7. Add a custom domain: `"routes": [{ "pattern": "<domain>", "custom_domain": true }]` in `wrangler.jsonc`, deploy again. Passkeys belong to the domain they were created on: create admin accounts on the final domain.

## Everyday

- `npm run deploy` builds and deploys. Content changes in the admin are live immediately (pages render on request); code changes need a deploy.
- After editing bindings in `wrangler.jsonc`, run `npm run cf-typegen` and commit `worker-configuration.d.ts`.
- `npm run preview` builds and serves the production bundle locally with `wrangler dev`.
- Logs: `npx wrangler tail`. Observability is enabled in `wrangler.jsonc`.
- Roll back: `npx wrangler rollback` (code only; D1 changes are not rolled back — use D1 Time Travel: `npx wrangler d1 time-travel`).

## Gotchas

- The Worker bundle includes the EmDash admin; it can exceed the Workers Free plan's compressed size limit. If deploy fails on size, the account needs Workers Paid.
- Sandboxed EmDash plugins need Worker Loader (`worker_loaders` in `wrangler.jsonc`), also Workers Paid.
- Moving content between environments: `npx emdash site export` / `site import` (see the `emdash-cli` skill). Never point a local build at the production database unless the user asks.
- `.env` and `.dev.vars` are local only and git-ignored. Never commit secrets.
