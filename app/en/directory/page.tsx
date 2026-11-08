import PrayerDirectoryPage from '@/components/PrayerDirectoryPage';
import { pageMetadata } from '@/lib/page-metadata';
export const metadata = pageMetadata('directory', 'en');
export default function Page() { return <PrayerDirectoryPage locale="en" />; }
