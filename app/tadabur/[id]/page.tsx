import { ReaderPage, readerMetadata } from '@/components/ReadingPages';
import { getReadingSummaries } from '@/lib/reading-store';
import { readingId, readingManifest, READING_ALIAS } from '@/lib/readings';

/**
 * Slug kanonis ikut diprerender (bukan hanya ID internal) supaya URL yang
 * didaftarkan di peta situs dilayani langsung dari cache, bukan dirender ulang.
 */
export async function generateStaticParams() {
  const summaries = await getReadingSummaries();
  return [
    ...readingManifest.map(e => ({ id: readingId(e.id) })),
    ...summaries.flatMap(e => e.slug ? [{ id: e.slug }, { id: e.id }] : [{ id: e.id }]),
    ...Object.keys(READING_ALIAS).map(id => ({ id })),
  ];
}

export const ensureStatic = 'navigation';
export function generateMetadata({params}:{params:Promise<{id:string}>}){return readerMetadata(params,'id');}
export default function Page({params}:{params:Promise<{id:string}>}){return <ReaderPage params={params} locale="id"/>;}

