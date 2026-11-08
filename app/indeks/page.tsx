import PrayerDirectoryPage from '@/components/PrayerDirectoryPage';
import type { DirectorySearchParams } from '@/lib/directory-url';
import { pageMetadata } from '@/lib/page-metadata';
export const metadata = pageMetadata('directory', 'id');
export default function Page({ searchParams }: { searchParams: DirectorySearchParams }) { return <PrayerDirectoryPage locale="id" searchParams={searchParams} />; }
