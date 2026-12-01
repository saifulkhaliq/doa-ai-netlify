import { prayerSegment } from '@/lib/corpus-id';
import { getCorpusTayang } from '@/lib/korpus-store';
import { PrayerPage, prayerMetadata } from '@/components/PrayerPage';

/**
 * Semua doa tayang diprerender saat build supaya HTML lengkap sudah tersedia
 * ketika perayap datang, bukan hanya kerangka halaman. Slug lama dan ID pendek
 * tetap dilayani: parameternya tidak ada di daftar ini dan dirender saat diminta
 * lalu dialihkan permanen ke URL kanonis.
 */
export async function generateStaticParams() {
  return (await getCorpusTayang()).map(entry => ({ id: prayerSegment(entry, 'id') }));
}

/**
 * Permintaan pertama untuk URL yang tidak diprerender (slug lama, ID pendek,
 * slug bahasa lain) harus menunggu render lengkap, supaya pengalihan permanen
 * dan 404 terkirim sebagai status HTTP, bukan setelah streaming dimulai.
 */
export const ensureStatic = 'navigation';

type Props = { params: Promise<{ id: string }> };

export function generateMetadata({ params }: Props) {
  return prayerMetadata({ params, locale: 'id' });
}

export default function Page({ params }: Props) {
  return <PrayerPage params={params} locale="id" />;
}
