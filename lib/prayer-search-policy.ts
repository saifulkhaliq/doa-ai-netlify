import type { DoaEntry } from './corpus';

// A safety ceiling, not a target: return fewer when fewer prayers fit.
export const MAX_SEARCH_RESULTS = 12;

/** Comparison key only. Never apply this to stored or displayed Arabic. */
export function prayerTextKey(text: string): string {
  return text.normalize('NFD')
    .replace(/[\u0640\u064b-\u065f\u0670\u06d6-\u06ed\s\p{P}]/gu, '')
    .replace(/ٱ/g, 'ا');
}

/** Enforce explicit practice limits in reviewed metadata, even if AI overlooks them. */
export function searchContextAllows(situation: string, entry: DoaEntry): boolean {
  const query = situation.toLowerCase().replace(
    /\b(?:tidak|bukan|not)\s+(?:(?:sedang|akan|currently|in|the|during)\s+){0,3}(?:pagi|petang|morning|evening|salat|shalat|salah)\b/g, ''
  );
  const practice = `${entry.judul} ${entry.judul_en} ${entry.situasi} ${entry.situasi_en}`.toLowerCase();
  const context = entry.konteks_en.toLowerCase();
  const morningEvening = (entry.jenis_materi === 'dzikir' && /\b(?:pagi|petang|morning|evening)\b/.test(practice)) ||
    /^(?:recited|to be recited) in the morning and evening\b/.test(context);
  if (morningEvening && !/\b(?:pagi|petang|morning|evening|subuh|fajr)\b/.test(query)) return false;
  const duringSalah = /\bthis prayer (?:was|is) recited during salah\b/.test(context);
  if (duringSalah && !/\b(?:salat|shalat|salah|namaz|sembahyang)\b/.test(query)) return false;
  return true;
}
