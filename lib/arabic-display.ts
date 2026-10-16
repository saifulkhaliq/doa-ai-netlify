/** Keep a pause sign with its preceding space so the font retains its base glyph. */
export function arabicDisplayRuns(text: string): { text: string; waqf: boolean }[] {
  return text.split(/([ \u00a0][\u06D6-\u06DC])/u).filter(Boolean).map(part => ({
    text: part,
    waqf: /^[ \u00a0][\u06D6-\u06DC]$/u.test(part),
  }));
}
