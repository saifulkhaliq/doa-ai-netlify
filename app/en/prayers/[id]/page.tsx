import { prayerSegment } from '@/lib/corpus-id';
import { getCorpusTayang } from '@/lib/korpus-store';
import { PrayerPage, prayerMetadata } from '@/components/PrayerPage';

/** Lihat catatan di app/doa/[id]/page.tsx: halaman ini juga diprerender. */
export async function generateStaticParams() {
  return (await getCorpusTayang()).map(entry => ({ id: prayerSegment(entry, 'en') }));
}

/**
 * Permintaan pertama untuk URL yang tidak diprerender (slug lama, ID pendek,
 * slug bahasa lain) harus menunggu render lengkap, supaya pengalihan permanen
 * dan 404 terkirim sebagai status HTTP, bukan setelah streaming dimulai.
 */
export const ensureStatic = 'navigation';

type Props = { params: Promise<{ id: string }> };

export function generateMetadata({ params }: Props) {
  return prayerMetadata({ params, locale: 'en' });
}

export default function Page({ params }: Props) {
  return <PrayerPage params={params} locale="en" />;
}
