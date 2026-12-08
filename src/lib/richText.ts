/**
 * Editor-authored HTML often joins every word with non-breaking spaces,
 * which forces the browser to split words mid-way. Convert them to normal
 * spaces so text wraps between words. Display only: stored content is unchanged.
 */
export function normalizeSpaces(html: string | null | undefined): string {
  if (!html) return "";
  return html.replace(/&nbsp;|&#160;|&#xa0;| /gi, " ");
}
