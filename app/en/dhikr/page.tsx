import DzikirClient from '@/components/DzikirClient';
import { pageMetadata } from '@/lib/page-metadata';

export const metadata = pageMetadata('dhikr', 'en');

export default function Page() {
  return <DzikirClient />;
}
