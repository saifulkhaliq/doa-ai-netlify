import type { MetadataRoute } from 'next';
import { ROUTES } from '@/lib/routes';
import { readingManifest, readingPath } from '@/lib/readings';

const BASE = 'https://doa.ai.id';
export default function sitemap(): MetadataRoute.Sitemap {
  const pages: MetadataRoute.Sitemap = Object.entries(ROUTES).flatMap(([page, route]) => (['id', 'en'] as const).map(locale => ({
    url: BASE + route[locale],
    changeFrequency: page === 'home' || page === 'dhikr' ? 'weekly' as const : 'monthly' as const,
    priority: page === 'home' ? 1 : page === 'dhikr' ? .9 : page === 'about' ? .8 : .5,
    alternates: { languages: { id: BASE + route.id, en: BASE + route.en } },
  })));
  return [...pages, ...readingManifest.flatMap(e => (['id','en'] as const).map(locale => ({ url: BASE + readingPath(e.id,locale), changeFrequency:'monthly' as const, priority:.6, alternates:{languages:{id:BASE+readingPath(e.id,'id'),en:BASE+readingPath(e.id,'en')}} })))];
}

