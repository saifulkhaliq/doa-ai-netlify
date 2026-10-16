import { arabicVerseNumber } from '@/lib/quran-verses';

export default function AyahMarker({ verse, en = false }: { verse: number; en?: boolean }) {
  // Hafs 0.18 shapes Arabic-Indic numbers as numbered mushaf ornaments.
  // Do not prepend U+06DD: that creates a second, empty ornament.
  return <span className="ayah-marker" role="img" aria-label={en ? `Verse ${verse}` : `Ayat ${verse}`} data-verse-number={verse}>
    <span lang="ar" dir="rtl" aria-hidden="true">{arabicVerseNumber(verse)}</span>
  </span>;
}
