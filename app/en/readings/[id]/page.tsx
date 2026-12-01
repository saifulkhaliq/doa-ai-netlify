import { ReaderPage, readerMetadata } from '@/components/ReadingPages';
import { getReadingSummaries } from '@/lib/reading-store';
import { readingSegment } from '@/lib/readings';

/**
 * `/en/readings/<slug>` memakai slug Inggris dari entri, bukan slug Indonesia.
 * Hanya slug Inggris kanonis yang diprerender; URL lama dialihkan permanen.
 */
export async function generateStaticParams() {
  const summaries = await getReadingSummaries();
  return summaries.map(reading => ({ id: readingSegment(reading, 'en') }));
}

export const ensureStatic = 'navigation';
export function generateMetadata({params}:{params:Promise<{id:string}>}){return readerMetadata(params,'en');}
export default function Page({params}:{params:Promise<{id:string}>}){return <ReaderPage params={params} locale="en"/>;}
