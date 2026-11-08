import type { DirectorySearchParams } from '@/lib/directory-url';
import { PrayerPage, prayerMetadata } from '@/components/PrayerPage';

export const instant = false;

type Props = { params: Promise<{ id: string }>; searchParams: DirectorySearchParams };

export function generateMetadata({ params }: Props) {
  return prayerMetadata({ params, locale: 'id' });
}

export default function Page({ params, searchParams }: Props) {
  return <PrayerPage params={params} searchParams={searchParams} locale="id" />;
}
