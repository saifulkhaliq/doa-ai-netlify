import Link from 'next/link';
import type { Locale } from '@/lib/i18n';
import type { DirectoryEntry } from '@/lib/prayer-directory';

/** Tautan internal ke doa lain dalam kategori yang sama. */
export default function RelatedPrayers({ entries, locale }: { entries: DirectoryEntry[]; locale: Locale }) {
  if (entries.length === 0) return null;
  return <nav aria-labelledby="related-prayers-heading" className="mt-10 rounded-2xl border border-line bg-surface p-5 sm:p-6">
    <h2 id="related-prayers-heading" className="text-base font-bold text-heading">
      {locale === 'en' ? 'Other prayers in this category' : 'Doa lain pada kategori ini'}
    </h2>
    <ul className="mt-3 space-y-1">
      {entries.map(entry => <li key={entry.id}>
        <Link href={entry.href[locale]} className="inline-flex min-h-11 items-center text-[15px] text-accent underline decoration-line underline-offset-2">
          {entry.title[locale]}
        </Link>
      </li>)}
    </ul>
  </nav>;
}
