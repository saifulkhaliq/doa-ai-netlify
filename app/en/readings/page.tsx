import { LibraryPage } from '@/components/ReadingPages';
import { pageMetadata } from '@/lib/page-metadata';
export const metadata = pageMetadata('readings','en');
export default function Page(){return <LibraryPage locale="en"/>;}

