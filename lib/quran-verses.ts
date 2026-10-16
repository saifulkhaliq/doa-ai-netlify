import manifest from '@/data/dhikr-verse-manifest.json';

export interface QuranVerseText { verse: number; text: string; }
export interface ShortQuranPassage { id: string; aliases: string[]; sura: number; basmala: string; verses: QuranVerseText[]; }
const passages: ShortQuranPassage[] = manifest;
const layoutText = (text: string) => text.replace(/\s+/gu, ' ').trim();

/** Add reviewed boundaries only when every Quran character still matches. */
export function shortQuranPassage(id: string, arab: string): ShortQuranPassage | undefined {
  const passage = passages.find(p => p.id === id || p.aliases.includes(id));
  if (!passage) return undefined;
  const expected = [passage.basmala, ...passage.verses.map(v => v.text)].join(' ');
  return layoutText(arab) === layoutText(expected) ? passage : undefined;
}
export function arabicVerseNumber(verse: number): string {
  return String(verse).replace(/[0-9]/g, digit => String.fromCharCode(0x0660 + Number(digit)));
}
