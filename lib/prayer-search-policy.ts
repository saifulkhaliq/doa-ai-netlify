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
    /\b(?:tidak|bukan|not)\s+(?:(?:sedang|akan|currently|in|the|during|at)\s+){0,3}(?:pagi|petang|morning|evening|malam|night|tidur|sleep|bedtime|salat|shalat|salah)\b/g, ''
  );
  const practice = `${entry.judul} ${entry.judul_en} ${entry.situasi} ${entry.situasi_en}`.toLowerCase();
  const context = entry.konteks_en.toLowerCase();
  // A historical occasion is not an exclusive restriction when the reviewed
  // context explicitly permits general use.
  if (/\b(?:its meaning can be used as a general prayer|may be used as a general prayer|can be recited generally|may be recited generally)\b/.test(context)) return true;
  const bothTimes = /^(?:recited|to be recited) in the morning and evening\b/.test(context);
  const morning = bothTimes || /\b(?:pagi|morning|subuh|fajr)\b/.test(practice);
  const evening = bothTimes || /\b(?:petang|evening)\b/.test(practice);
  const night = /\b(?:malam|night)\b/.test(practice);
  const sleep = /\b(?:tidur|sleep|bedtime|waking)\b/.test(practice) ||
    /mentions morning, evening and bedtime/.test(context);
  const hasTime = morning || evening || night || sleep;
  const matchingTime = (morning && /\b(?:pagi|morning|subuh|fajr)\b/.test(query)) ||
    ((evening || night) && /\b(?:petang|evening|malam|night)\b/.test(query)) ||
    (sleep && /\b(?:tidur|sleep|bedtime|waking|bangun)\b/.test(query));
  if (hasTime && !matchingTime) return false;
  const duringSalah = /\bthis prayer (?:was|is) recited during salah\b/.test(context);
  if (duringSalah && !/\b(?:salat|shalat|salah|namaz|sembahyang)\b/.test(query)) return false;
  return true;
}
