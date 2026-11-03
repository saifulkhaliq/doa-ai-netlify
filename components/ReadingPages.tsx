import { Suspense } from 'react';
import { notFound, permanentRedirect } from 'next/navigation';
import type { Metadata } from 'next';
import { getReading, getReadingSummaries } from '@/lib/reading-store';
import { findReading, readingAlias, readingId, readingManifest, readingPath } from '@/lib/readings';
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
  const manifest = findReading(alias ?? id);
  if (!entry || !manifest) notFound();
  if (id !== readingId(manifest.id)) {
    permanentRedirect(readingPath(manifest.id, locale) + (alias ? '#verse-21-85' : ''));
  }
  const index = readingManifest.findIndex(e => e.id === manifest.id);
  return <QuranReading entry={entry} manifest={manifest} previous={readingManifest[index-1]?.id} next={readingManifest[index+1]?.id}/>;
}
export function ReaderPage(props: { params: Promise<{id:string}>;locale:Locale }) { return <Suspense fallback={<Loading locale={props.locale}/>}><ReadingData {...props}/></Suspense>; }
export async function readerMetadata(params:Promise<{id:string}>,locale:Locale):Promise<Metadata> {
  const {id}=await params;const item=findReading(readingAlias(id) || id);
  if(!item)return {title:locale==='en'?'Passage not found':'Bacaan tidak ditemukan',robots:{index:false}};
  const title=locale==='en'?item.title_en:item.title;
  const path=readingPath(item.id,locale);
  return {title,description:`${title} · ${item.references}`,alternates:{canonical:path,languages:{id:readingPath(item.id,'id'),en:readingPath(item.id,'en'),'x-default':readingPath(item.id,'id')}},openGraph:{title:`${title} · DOA-AI`,url:path,locale:locale==='en'?'en_US':'id_ID',type:'article'}};
}
