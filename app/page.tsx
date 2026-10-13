import HomeClient from '@/components/HomeClient';
import { pageMetadata } from '@/lib/page-metadata';

export const metadata = pageMetadata('home', 'id');

export default function Page() {
  return <HomeClient />;
}
