import TentangClient from '@/components/TentangClient';
import { pageMetadata } from '@/lib/page-metadata';

export const metadata = pageMetadata('about', 'id');

export default function Page() {
  return <TentangClient />;
}
