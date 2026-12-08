/**
 * Admin UI for the link field: choose an entry on this site (searched across
 * routable collections) or type a web address, plus optional link text and
 * "open in a new tab".
 */
import { Button, Input, Select, Switch } from '@cloudflare/kumo';
import * as React from 'react';
import type { EntryLink, LinkFieldOptions, LinkValue } from './types';
import { isLinkValue } from './types';

interface FieldWidgetProps {
  value: unknown;
  onChange: (value: unknown) => void;
  label: string;
  id: string;
  required?: boolean;
  options?: Record<string, unknown>;
  minimal?: boolean;
}

interface CollectionMeta {
  slug: string;
  label: string;
  labelSingular: string;
}

interface SearchResult {
  collection: string;
  id: string;
  title: string;
  slug: string | null;
  status: string;
}

const API = '/_emdash/api';
// EmDash's CSRF check for same-origin API calls from the admin.
const HEADERS = { 'X-EmDash-Request': '1' };

async function api<T>(path: string): Promise<T> {
  const res = await fetch(`${API}${path}`, { credentials: 'same-origin', headers: HEADERS });
  if (!res.ok) throw new Error(`${res.status}`);
  const body = (await res.json()) as { data: T };
  return body.data;
}

let manifestPromise: Promise<CollectionMeta[]> | undefined;
/** Collections that have public URLs (a urlPattern), from the admin manifest. */
function routableCollections(): Promise<CollectionMeta[]> {
  manifestPromise ??= api<{
    collections: Record<string, { label: string; labelSingular?: string; urlPattern?: string }>;
  }>('/manifest').then((m) =>
    Object.entries(m.collections)
      .filter(([, c]) => Boolean(c.urlPattern))
      .map(([slug, c]) => ({ slug, label: c.label, labelSingular: c.labelSingular ?? c.label })),
  );
  return manifestPromise;
}

type Item = { id: string; slug: string | null; status: string; data: { title?: string; name?: string } };
const titleOf = (item: Item) => item.data.title || item.data.name || item.slug || item.id;

async function searchEntries(collections: string[], q: string): Promise<SearchResult[]> {
  const query = q.trim() ? `&q=${encodeURIComponent(q.trim())}` : '&orderBy=updatedAt&order=desc';
  const lists = await Promise.all(
    collections.map((collection) =>
      api<{ items: Item[] }>(`/content/${encodeURIComponent(collection)}?limit=6${query}`)
        .then(({ items }) =>
          items.map((item) => ({
            collection,
            id: item.id,
            title: titleOf(item),
            slug: item.slug,
            status: item.status,
          })),
        )
        .catch(() => [] as SearchResult[]),
    ),
  );
  return lists.flat();
}

function LinkField({ value, onChange, label, id, required, options }: FieldWidgetProps) {
  const opts = (options ?? {}) as LinkFieldOptions;
  const link: LinkValue | undefined = isLinkValue(value) ? value : undefined;
  const [mode, setMode] = React.useState<'entry' | 'url'>(link?.type ?? 'entry');
  const [collections, setCollections] = React.useState<CollectionMeta[]>([]);
  const [query, setQuery] = React.useState('');
  const [results, setResults] = React.useState<SearchResult[]>([]);
  const [picking, setPicking] = React.useState(!link || link.type !== 'entry');
  // The linked entry's current title, fetched for display only (never stored,
  // so opening the editor doesn't create changes).
  const [entryTitle, setEntryTitle] = React.useState<string | null>(null);

  React.useEffect(() => {
    routableCollections()
      .then((all) =>
        setCollections(opts.collections ? all.filter((c) => opts.collections!.includes(c.slug)) : all),
      )
      .catch(() => setCollections([]));
  }, [opts.collections?.join(',')]);

  // Search as the editor types (debounced).
  React.useEffect(() => {
    if (mode !== 'entry' || !picking || collections.length === 0) return;
    const timer = setTimeout(() => {
      searchEntries(
        collections.map((c) => c.slug),
        query,
      ).then(setResults);
    }, 200);
    return () => clearTimeout(timer);
  }, [mode, picking, query, collections]);

  // Show the linked entry's current title (it may have been renamed since it was picked).
  const linkedId = link?.type === 'entry' ? `${link.collection}/${link.id}` : undefined;
  React.useEffect(() => {
    if (link?.type !== 'entry') return;
    let cancelled = false;
    setEntryTitle(null);
    api<{ item: Item }>(`/content/${encodeURIComponent(link.collection)}/${encodeURIComponent(link.id)}`)
      .then(({ item }) => !cancelled && setEntryTitle(titleOf(item)))
      .catch(() => !cancelled && setEntryTitle('Missing entry: pick another'));
    return () => {
      cancelled = true;
    };
  }, [linkedId]);

  const base = { label: link?.label, newTab: link?.newTab };
  const update = (next: Partial<LinkValue>) => onChange({ ...(link ?? { type: mode }), ...next });
  const collectionName = (slug: string) => collections.find((c) => c.slug === slug)?.labelSingular ?? slug;

  const pick = (result: SearchResult) => {
    const next: EntryLink = { ...base, type: 'entry', collection: result.collection, id: result.id };
    setEntryTitle(result.title);
    onChange(next);
    setPicking(false);
    setQuery('');
  };

  return (
    <fieldset className="border-kumo-line flex flex-col gap-3 rounded-lg border p-4">
      <legend className="text-kumo-default px-1 text-sm font-medium">
        {label}
        {required && <span className="text-kumo-danger ml-0.5">*</span>}
      </legend>

      {opts.label !== false && (
        <Input
          id={`${id}-label`}
          label="Link text"
          placeholder={opts.labelPlaceholder ?? 'e.g. Read more'}
          value={link?.label ?? ''}
          onChange={(e) => update({ label: e.target.value || undefined })}
        />
      )}

      <Select
        label="Links to"
        value={mode}
        onValueChange={(v) => {
          const next = v as 'entry' | 'url';
          setMode(next);
          setPicking(next === 'entry');
          onChange(next === 'url' ? { ...base, type: 'url', url: '' } : undefined);
        }}
        items={[
          { label: 'A page on this site', value: 'entry' },
          { label: 'A web address', value: 'url' },
        ]}
      />

      {mode === 'url' && (
        <Input
          id={`${id}-url`}
          type="url"
          label="Web address"
          description="https://…, mailto:…, tel:… or a path such as /contact"
          placeholder="https://"
          value={link?.type === 'url' ? link.url : ''}
          onChange={(e) => onChange({ ...base, type: 'url', url: e.target.value })}
        />
      )}

      {mode === 'entry' && link?.type === 'entry' && !picking && (
        <div className="bg-kumo-tint flex items-center justify-between gap-3 rounded-md px-3 py-2">
          <div className="min-w-0">
            <p className="text-kumo-default truncate text-sm font-medium">{entryTitle ?? 'Loading…'}</p>
            <p className="text-kumo-subtle text-xs">{collectionName(link.collection)}</p>
          </div>
          <Button variant="secondary" size="sm" onClick={() => setPicking(true)}>
            Change
          </Button>
        </div>
      )}

      {mode === 'entry' && picking && (
        <div className="flex flex-col gap-2">
          <Input
            id={`${id}-search`}
            type="search"
            label="Find a page"
            placeholder={`Search ${collections.map((c) => c.label.toLowerCase()).join(', ')}…`}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <ul
            className="border-kumo-line flex max-h-64 flex-col overflow-auto rounded-md border"
            role="listbox"
          >
            {results.length === 0 && <li className="text-kumo-subtle px-3 py-2 text-sm">No matches</li>}
            {results.map((r) => (
              <li key={`${r.collection}:${r.id}`}>
                <button
                  type="button"
                  className="hover:bg-kumo-tint flex w-full items-center justify-between gap-3 px-3 py-2 text-left text-sm"
                  onClick={() => pick(r)}
                >
                  <span className="text-kumo-default truncate">{r.title}</span>
                  <span className="text-kumo-subtle shrink-0 text-xs">
                    {collectionName(r.collection)}
                    {r.status !== 'published' && ` · ${r.status}`}
                  </span>
                </button>
              </li>
            ))}
          </ul>
          {link?.type === 'entry' && (
            <Button variant="ghost" size="sm" onClick={() => setPicking(false)}>
              Cancel
            </Button>
          )}
        </div>
      )}

      {link && (
        <div className="flex items-center justify-between gap-3">
          <Switch
            label="Open in a new tab"
            checked={Boolean(link.newTab)}
            onCheckedChange={(checked) => update({ newTab: checked || undefined })}
          />
          <Button variant="ghost" size="sm" onClick={() => onChange(undefined)}>
            Remove link
          </Button>
        </div>
      )}
    </fieldset>
  );
}

export const fields = {
  link: LinkField,
};
