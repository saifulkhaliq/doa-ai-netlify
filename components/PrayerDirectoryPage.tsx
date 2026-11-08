import { Suspense } from 'react';
import { connection } from 'next/server';
import { redirect } from 'next/navigation';
import { getDirectorySummaries } from '@/lib/prayer-directory-store';
import { localizedDirectorySearch, queryParams, type DirectorySearchParams } from '@/lib/directory-url';
import { directoryPath } from '@/lib/prayer-directory';
import type { Locale } from '@/lib/i18n';
import PrayerDirectory from './PrayerDirectory';

async function DirectoryData({ locale, searchParams }: { locale: Locale; searchParams: DirectorySearchParams }) {
  await connection();
  const query = queryParams(await searchParams).toString();
  const normalized = localizedDirectorySearch(query, locale);
  if ((query ? `?${query}` : '') !== normalized) redirect(directoryPath(locale) + normalized);
  return <PrayerDirectory entries={await getDirectorySummaries()} />;
}
export default function PrayerDirectoryPage({ locale, searchParams }: { locale: Locale; searchParams: DirectorySearchParams }) {
  return <Suspense fallback={<p role="status" className="py-12">{locale === 'en' ? 'Loading prayer directory…' : 'Memuat daftar doa…'}</p>}><DirectoryData locale={locale} searchParams={searchParams} /></Suspense>;
}
