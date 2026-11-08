'use client';

import { createContext, useCallback, useContext, useEffect, useSyncExternalStore } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { localizedPath, routeLocale, ROUTES } from '@/lib/routes';
import { fromDirectory, localizedDirectorySearch } from '@/lib/directory-url';
import { useStoredValue } from './useStoredValue';
import type { Locale } from '@/lib/i18n';
import { STRINGS, type Strings } from '@/lib/i18n';

const KEY = 'doa-ai-locale';
interface LocaleCtx {
  locale: Locale;
  t: Strings;
  setLocale: (l: Locale) => void;
  ready: boolean;
}

const Ctx = createContext<LocaleCtx>({
  locale: 'id',
  t: STRINGS.id,
  setLocale: () => {},
  ready: false,
});

function validateLocale(raw: unknown): Locale { return raw === 'en' ? 'en' : 'id'; }
function detectLanguage(): Locale { return navigator.languages?.some(l => /^(id|ms)(-|$)/i.test(l)) ? 'id' : 'en'; }

export function LocaleProvider({ children }: { children: React.ReactNode }) {
  const [storedLocale, setStoredLocale] = useStoredValue<Locale>(KEY, 'id', validateLocale, detectLanguage);
  const pathname = usePathname();
  const router = useRouter();
  // A shared URL determines its language, independent of the recipient's saved preference.
  const locale = routeLocale(pathname) ?? storedLocale;
  const setLocale = useCallback((l: Locale) => {
    setStoredLocale(l);
    // Make the explicit choice available before the next document request.
    try {
      document.cookie = `${KEY}=${l}; Path=/; Max-Age=31536000; SameSite=Lax${location.protocol === 'https:' ? '; Secure' : ''}`;
    } catch { /* In-session language switching still works without cookies. */ }
    const target = localizedPath(pathname, l);
    const search = window.location.search;
    const directory = pathname === ROUTES.directory.id || pathname === ROUTES.directory.en || fromDirectory(new URLSearchParams(search));
    const localizedSearch = directory ? localizedDirectorySearch(search, l) : search;
    if (target !== pathname) router.push(target + localizedSearch + window.location.hash, { scroll: false });
  }, [pathname, router, setStoredLocale]);
  const ready = useSyncExternalStore(() => () => {}, () => true, () => false);
  useEffect(() => { document.documentElement.lang = locale; }, [locale]);

  return (
    <Ctx.Provider value={{ locale, t: STRINGS[locale], setLocale, ready }}>
      {children}
    </Ctx.Provider>
  );
}

export function useLocale(): LocaleCtx {
  return useContext(Ctx);
}

