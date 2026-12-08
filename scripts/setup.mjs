#!/usr/bin/env node
/**
 * First-run setup for a project made from this template (`npm run setup`).
 *
 *   npm run setup -- --name my-site --url https://my-site.com --title "My Site" --tagline "Notes and essays"
 *
 * Every flag is optional, and running it again is safe:
 * - writes EMDASH_ENCRYPTION_KEY to .env, unless one is already there;
 * - --name renames the package, the Worker, the D1 database and the R2 bucket;
 * - --url sets the site address in astro.config.mjs and the seed;
 * - --title and --tagline set the site settings in the seed (applied when
 *   the admin setup wizard first runs).
 */
import { randomBytes } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { parseArgs } from 'node:util';

const root = new URL('../', import.meta.url);
const file = (path) => new URL(path, root);
const read = (path) => readFileSync(file(path), 'utf8');
const write = (path, text) => writeFileSync(file(path), text);

const { values: args } = parseArgs({
  options: {
    name: { type: 'string' },
    url: { type: 'string' },
    title: { type: 'string' },
    tagline: { type: 'string' },
    help: { type: 'boolean', short: 'h' },
  },
});

if (args.help) {
  console.log(read('scripts/setup.mjs').split('*/')[0]);
  process.exit(0);
}

const done = [];

// 1. Encryption key for secrets EmDash stores in the database.
const envPath = '.env';
const env = existsSync(file(envPath)) ? read(envPath) : '';
if (/^EMDASH_ENCRYPTION_KEY=[^\s#]+/m.test(env)) {
  done.push('.env already has EMDASH_ENCRYPTION_KEY; left alone');
} else {
  const line = `EMDASH_ENCRYPTION_KEY=emdash_enc_v1_${randomBytes(32).toString('base64url')}`;
  const next = /^EMDASH_ENCRYPTION_KEY=.*$/m.test(env)
    ? env.replace(/^EMDASH_ENCRYPTION_KEY=.*$/m, line)
    : `${env}${env && !env.endsWith('\n') ? '\n' : ''}${line}\n`;
  write(envPath, next);
  done.push('wrote EMDASH_ENCRYPTION_KEY to .env');
}

// 2. Project name: package, Worker, database and bucket.
if (args.name) {
  const name = args.name
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '');
  if (!name) throw new Error('--name must contain letters or numbers');
  const pkg = JSON.parse(read('package.json'));
  const previous = pkg.name;
  pkg.name = name;
  write('package.json', `${JSON.stringify(pkg, null, 2)}\n`);
  write('wrangler.jsonc', read('wrangler.jsonc').replaceAll(previous, name));
  done.push(`renamed ${previous} → ${name} (package.json, wrangler.jsonc)`);
}

// 3. Site address.
if (args.url) {
  const url = new URL(args.url).origin;
  write(
    'astro.config.mjs',
    read('astro.config.mjs').replace(/^const DEFAULT_SITE = .*;$/m, `const DEFAULT_SITE = '${url}';`),
  );
  done.push(`site URL → ${url} (astro.config.mjs)`);
}

// 4. Seeded site settings.
if (args.url || args.title || args.tagline) {
  const seed = JSON.parse(read('seed/seed.json'));
  seed.settings ??= {};
  if (args.url) seed.settings.url = new URL(args.url).origin;
  if (args.title) seed.settings.title = seed.meta.name = args.title;
  if (args.tagline) seed.settings.tagline = args.tagline;
  write('seed/seed.json', `${JSON.stringify(seed, null, '\t')}\n`);
  done.push('updated site settings in seed/seed.json');
}

console.log(done.map((line) => `  ✓ ${line}`).join('\n'));
console.log('\n  Next: npm run dev, then open http://localhost:4321/_emdash/admin\n');
