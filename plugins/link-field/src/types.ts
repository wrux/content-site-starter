/**
 * The value a link field stores (a `json` field with `widget: "link-field:link"`).
 *
 * An entry link stores the target's database id, not its URL, so changing the
 * target's slug or URL pattern never breaks it. The site turns it into a URL
 * when rendering (src/lib/links.ts).
 */
export type LinkValue = EntryLink | UrlLink;

interface LinkBase {
  /** Link text, when the field asks for one. */
  label?: string;
  /** Open in a new tab. */
  newTab?: boolean;
}

export interface EntryLink extends LinkBase {
  type: 'entry';
  /** Collection slug, e.g. "pages". */
  collection: string;
  /** The entry's id (ULID). */
  id: string;
}

export interface UrlLink extends LinkBase {
  type: 'url';
  /** An absolute URL, a mailto:/tel: link, or a path on this site. */
  url: string;
}

/** Options for the widget, set on the field in the seed (`options`). */
export interface LinkFieldOptions {
  /** Collections an editor can link to. Default: every one passed to the plugin. */
  collections?: string[];
  /** Ask for link text. Default true. */
  label?: boolean;
  /** Placeholder for the link text input. */
  labelPlaceholder?: string;
}

export function isLinkValue(value: unknown): value is LinkValue {
  if (!value || typeof value !== 'object') return false;
  const v = value as Record<string, unknown>;
  return (
    (v.type === 'entry' && typeof v.collection === 'string' && typeof v.id === 'string') ||
    (v.type === 'url' && typeof v.url === 'string')
  );
}
