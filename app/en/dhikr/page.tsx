import DzikirClient from '@/components/DzikirClient';
import { getDzikirItems } from '@/lib/dzikir-items';
import { pageMetadata } from '@/lib/page-metadata';

export const metadata = pageMetadata('dhikr', 'en');

/** Bacaan dirender di server agar teks dzikir tersedia tanpa menunggu JavaScript. */
export default async function Page() {
  const [pagi, petang] = await Promise.all([getDzikirItems('pagi'), getDzikirItems('petang')]);
  return <DzikirClient items={{ pagi, petang }} />;
}
