import KoleksiClient from '@/components/KoleksiClient';
import { pageMetadata } from '@/lib/page-metadata';

export const metadata = pageMetadata('collection', 'id');

export default function Page() {
  return <KoleksiClient />;
}
