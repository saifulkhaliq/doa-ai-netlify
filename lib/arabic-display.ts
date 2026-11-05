type ArabicRun = { text: string; waqf: boolean; dottedYeh?: true };
/** Keep a pause sign with its preceding space so the font retains its base glyph. */
export function arabicDisplayRuns(text: string): ArabicRun[] {
  return text.split(/([ \u00a0][\u06D6-\u06DC])/u).filter(Boolean).flatMap((part): ArabicRun[] => {
    if (/^[ \u00a0][\u06D6-\u06DC]$/u.test(part)) return [{ text: part, waqf: true }];
    // Hafs 0.18 draws final U+064A without dots. Use the existing companion
    // font for the WHOLE word so joining and harakat remain intact. U+0649,
    // Quran spelling, tatweel and the original font bytes are never changed.
    return part.split(/([\p{L}\p{M}\u0640]*ي\p{M}*)(?![\p{L}\p{M}\u0640])/u).filter(Boolean).map(word =>
      /ي\p{M}*$/u.test(word)
        ? { text: word, waqf: false, dottedYeh: true as const }
        : { text: word, waqf: false });
  });
}
