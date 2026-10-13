import type { MetadataRoute } from 'next';
import { ROUTES } from '@/lib/routes';

const BASE = 'https://doa.ai.id';
export default function sitemap(): MetadataRoute.Sitemap {
  return Object.entries(ROUTES).flatMap(([page, route]) => (['id', 'en'] as const).map(locale => ({
    url: BASE + route[locale],
    changeFrequency: page === 'home' || page === 'dhikr' ? 'weekly' as const : 'monthly' as const,
    priority: page === 'home' ? 1 : page === 'dhikr' ? .9 : page === 'about' ? .8 : .5,
    alternates: { languages: { id: BASE + route.id, en: BASE + route.en } },
  })));
}
