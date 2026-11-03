import { ReaderPage, readerMetadata } from '@/components/ReadingPages';
import { readingId, readingManifest, READING_ALIAS } from '@/lib/readings';
export function generateStaticParams(){return [...readingManifest.map(e=>({id:readingId(e.id)})),...Object.keys(READING_ALIAS).map(id=>({id}))];}
export function generateMetadata({params}:{params:Promise<{id:string}>}){return readerMetadata(params,'en');}
export default function Page({params}:{params:Promise<{id:string}>}){return <ReaderPage params={params} locale="en"/>;}

