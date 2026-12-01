import { Suspense } from 'react';
import { notFound, permanentRedirect } from 'next/navigation';
import type { Metadata } from 'next';
import { getReading, getReadingSummaries } from '@/lib/reading-store';
import { findReading, readingAlias, readingPath, readingSegment } from '@/lib/readings';
import type { Locale } from '@/lib/i18n';
import ReadingLibrary from './ReadingLibrary';
import QuranReading from './QuranReading';

function Loading({ locale }: { locale: Locale }) { return <p role="status" className="py-12 text-muted">{locale === 'en' ? 'Loading passages…' : 'Memuat bacaan…'}</p>; }
async function LibraryData() { return <ReadingLibrary entries={await getReadingSummaries()}/>; }
export function LibraryPage({ locale }: { locale: Locale }) { return <Suspense fallback={<Loading locale={locale}/>}><LibraryData/></Suspense>; }
async function ReadingData({ params, locale }: { params: Promise<{id:string}>; locale:Locale }) {
  const { id } = await params;
  const alias = readingAlias(id);
  const entry = await getReading(alias ?? id);
  const manifest = entry && findReading(entry.id);
  if (!entry || !manifest) notFound();
  const segment = readingSegment(entry, locale);
  if (id !== segment) {
    permanentRedirect(readingPath(segment, locale) + (alias ? '#verse-21-85' : ''));
  }
  const summaries = await getReadingSummaries();
  const index = summaries.findIndex(e => e.id === manifest.id);
  const previous = summaries[index - 1];
  const next = summaries[index + 1];
  return <QuranReading entry={entry} manifest={manifest} previous={previous && readingSegment(previous, locale)} next={next && readingSegment(next, locale)}/>;
}
/**
 * Halaman baca tidak dibungkus <Suspense>: saat URL tidak ada di daftar
 * prerender, permintaan pertama menunggu render lengkap agar pengalihan dan
 * 404 terkirim sebagai status HTTP, bukan setelah streaming dimulai.
 */
export function ReaderPage(props: { params: Promise<{id:string}>;locale:Locale }) { return <ReadingData {...props}/>; }
export async function readerMetadata(params:Promise<{id:string}>,locale:Locale):Promise<Metadata> {
  const { id } = await params;
  const entry = await getReading(readingAlias(id) ?? id);
  const item = entry && findReading(entry.id);
  if(!entry || !item)return {title:locale==='en'?'Passage not found':'Bacaan tidak ditemukan',robots:{index:false}};
  const title=locale==='en'?item.title_en:item.title;
  const segment = readingSegment(entry, locale);
  const path=readingPath(segment,locale);
  return {title,description:`${title} · ${item.references}`,alternates:{canonical:path,languages:{id:readingPath(readingSegment(entry,'id'),'id'),en:readingPath(readingSegment(entry,'en'),'en'),'x-default':readingPath(readingSegment(entry,'id'),'id')}},openGraph:{title:`${title} · DOA-AI`,url:path,locale:locale==='en'?'en_US':'id_ID',type:'article'}};
}
