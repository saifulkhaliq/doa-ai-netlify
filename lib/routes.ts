import type { Locale } from './i18n';

export const ROUTES = {
  home: { id: '/', en: '/en' },
  directory: { id: '/indeks', en: '/en/directory' },
  collection: { id: '/koleksi', en: '/en/collection' },
  dhikr: { id: '/dzikir', en: '/en/dhikr' },
  readings: { id: '/tadabur', en: '/en/readings' },
  about: { id: '/tentang', en: '/en/about' },
} as const;
const PRAYERS = { id: '/doa', en: '/en/prayers' } as const;

export function prayerPath(id: string, locale: Locale): string {
  return PRAYERS[locale] + '/' + encodeURIComponent(id);
}

export type PageKey = keyof typeof ROUTES;

export function routeLocale(pathname: string): Locale | undefined {
  const path = pathname.replace(/\/$/, '') || '/';
  if (path.startsWith(PRAYERS.en + '/')) return 'en';
  if (path.startsWith(PRAYERS.id + '/')) return 'id';
  if (path.startsWith('/en/readings/')) return 'en';
  if (path.startsWith('/tadabur/')) return 'id';
  const route = Object.values(ROUTES).find(route => route.id === path || route.en === path);
  return route ? (route.en === path ? 'en' : 'id') : undefined;
}

export function localizedPath(pathname: string, locale: Locale): string {
  const path = pathname.replace(/\/$/, '') || '/';
  for (const base of Object.values(PRAYERS)) {
    if (path.startsWith(base + '/')) return PRAYERS[locale] + path.slice(base.length);
  }
  for (const prefix of ['/tadabur/', '/en/readings/']) if (path.startsWith(prefix)) return ROUTES.readings[locale] + '/' + path.slice(prefix.length);
  const route = Object.values(ROUTES).find(route => route.id === path || route.en === path);
  return route ? route[locale] : pathname;
}

