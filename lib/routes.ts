import type { Locale } from './i18n';

export const ROUTES = {
  home: { id: '/', en: '/en' },
  collection: { id: '/koleksi', en: '/en/collection' },
  dhikr: { id: '/dzikir', en: '/en/dhikr' },
  about: { id: '/tentang', en: '/en/about' },
} as const;
export type PageKey = keyof typeof ROUTES;

export function routeLocale(pathname: string): Locale | undefined {
  const path = pathname.replace(/\/$/, '') || '/';
  const route = Object.values(ROUTES).find(route => route.id === path || route.en === path);
  return route ? (route.en === path ? 'en' : 'id') : undefined;
}

export function localizedPath(pathname: string, locale: Locale): string {
  const path = pathname.replace(/\/$/, '') || '/';
  const route = Object.values(ROUTES).find(route => route.id === path || route.en === path);
  return route ? route[locale] : pathname;
}
