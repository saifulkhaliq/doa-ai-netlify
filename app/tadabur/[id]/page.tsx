import { ReaderPage, readerMetadata } from '@/components/ReadingPages';
import { getReadingSummaries } from '@/lib/reading-store';
import { readingSegment } from '@/lib/readings';

/**
 * Hanya slug Indonesia kanonis yang diprerender. URL lama (ID internal, slug
 * Inggris, alias ayat) tidak didaftarkan agar permintaan pertama menunggu
 * render lengkap dan mengirim pengalihan permanen yang sebenarnya.
 */
export async function generateStaticParams() {
  const summaries = await getReadingSummaries();
  return summaries.map(reading => ({ id: readingSegment(reading, 'id') }));
}

export const ensureStatic = 'navigation';
export function generateMetadata({params}:{params:Promise<{id:string}>}){return readerMetadata(params,'id');}
export default function Page({params}:{params:Promise<{id:string}>}){return <ReaderPage params={params} locale="id"/>;}
