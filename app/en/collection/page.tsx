import KoleksiClient from '@/components/KoleksiClient';
import { pageMetadata } from '@/lib/page-metadata';

export const metadata = pageMetadata('collection', 'en');

export default function Page() {
  return <KoleksiClient />;
}
