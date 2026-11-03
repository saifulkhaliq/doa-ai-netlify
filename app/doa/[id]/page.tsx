import { PrayerPage, prayerMetadata } from '@/components/PrayerPage';

export const instant = false;

type Props = { params: Promise<{ id: string }> };

export function generateMetadata({ params }: Props) {
  return prayerMetadata({ params, locale: 'id' });
}

export default function Page({ params }: Props) {
  return <PrayerPage params={params} locale="id" />;
}
