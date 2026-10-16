import { LibraryPage } from '@/components/ReadingPages';
import { pageMetadata } from '@/lib/page-metadata';
export const metadata = pageMetadata('readings','id');
export default function Page(){return <LibraryPage locale="id"/>;}

