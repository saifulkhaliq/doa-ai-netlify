import { Suspense } from 'react';
import HomeQuote from '@/components/HomeQuote';
import HomeClient from '@/components/HomeClient';
import HomeExplore from '@/components/HomeExplore';
import { pageMetadata } from '@/lib/page-metadata';

export const metadata = pageMetadata('home', 'en');

export default function Page() {
  return <HomeClient
    quote={<Suspense fallback={null}><HomeQuote locale="en" /></Suspense>}
    explore={<HomeExplore locale="en" />}
  />;
}
