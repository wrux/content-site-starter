/** Small formatting helpers shared by pages and components. */
import { SITE_DEFAULTS } from './site';

/** "8 December 2026" in the site's locale. */
export function formatDate(date: Date | null | undefined, locale: string = SITE_DEFAULTS.locale) {
  if (!date) return '';
  return date.toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric' });
}

type PortableTextLike = { _type?: string; children?: { text?: string }[] }[] | null | undefined;

/** The plain text of Portable Text blocks (for excerpts, reading time, llms.txt). */
export function plainText(blocks: PortableTextLike): string {
  if (!Array.isArray(blocks)) return '';
  return blocks
    .filter((block) => block?._type === 'block')
    .map((block) => (block.children ?? []).map((child) => child.text ?? '').join(''))
    .join('\n\n');
}

/** Minutes to read, at ~230 words a minute; never less than one. */
export function readingTime(blocks: PortableTextLike): number {
  const words = plainText(blocks).split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 230));
}

/** Cut text at a word boundary and mark the cut. Search results show ~155 characters. */
export function clip(text: string, max = 155): string {
  const plain = text.replace(/\s+/g, ' ').trim();
  if (plain.length <= max) return plain;
  return `${plain.slice(0, plain.lastIndexOf(' ', max - 1)).replace(/[,;:.\s]+$/, '')}…`;
}
