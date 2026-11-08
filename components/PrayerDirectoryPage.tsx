import { Suspense } from 'react';
import { connection } from 'next/server';
import { getCorpusTayang } from '@/lib/korpus-store';
import { prayerSegment } from '@/lib/corpus-id';
import { prayerPath } from '@/lib/routes';
import { prayerCategories } from '@/lib/prayer-directory';
import type { Locale } from '@/lib/i18n';
import PrayerDirectory from './PrayerDirectory';

async function DirectoryData() {
  await connection();
  const entries = (await getCorpusTayang()).filter(entry => !entry.duplicate_of);
  return <PrayerDirectory entries={entries.map(entry => ({
    id: entry.id,
    title: { id: entry.judul, en: entry.judul_en },
    situation: { id: entry.situasi, en: entry.situasi_en },
    href: { id: prayerPath(prayerSegment(entry, 'id'), 'id'), en: prayerPath(prayerSegment(entry, 'en'), 'en') },
    tags: entry.tags,
    categories: prayerCategories(entry),
  }))} />;
}
export default function PrayerDirectoryPage({ locale }: { locale: Locale }) {
  return <Suspense fallback={<p role="status" className="py-12">{locale === 'en' ? 'Loading prayer directory…' : 'Memuat indeks doa…'}</p>}><DirectoryData /></Suspense>;
}
