import HomeClient from '@/components/HomeClient';
import { pageMetadata } from '@/lib/page-metadata';

export const metadata = pageMetadata('home', 'en');

export default function Page() {
  return <HomeClient />;
}
