// A safety ceiling, not a target: return fewer when fewer prayers fit.
export const MAX_SEARCH_RESULTS = 12;

/** Comparison key only. Never apply this to stored or displayed Arabic. */
export function prayerTextKey(text: string): string {
  return text.normalize('NFD')
    .replace(/[\u0640\u064b-\u065f\u0670\u06d6-\u06ed\s\p{P}]/gu, '')
    .replace(/ٱ/g, 'ا');
}
