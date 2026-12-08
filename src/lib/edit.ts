/**
 * Visual editing helpers.
 *
 * EmDash gives every entry an `edit` proxy. Spread a field of it onto the
 * element that renders that field (`{...entry.edit.title}`) and, in edit mode,
 * clicking the element edits the field: text in place, images through the media
 * picker, rich text in an inline editor, and other fields (blocks, URLs…) in
 * the admin. Outside edit mode the proxy spreads to nothing.
 */

/** True when the page is rendering for an editor in edit mode. */
export function isEditing(entry: { edit: object }): boolean {
  // The proxy exposes its annotation as an own key only in edit mode.
  return Object.keys(entry.edit).length > 0;
}
