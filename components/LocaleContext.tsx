'use client';

import { createContext, useCallback, useContext, useEffect, useSyncExternalStore } from 'react';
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
  const [locale, setStoredLocale] = useStoredValue<Locale>(KEY, 'id', validateLocale, detectLanguage);
  const setLocale = useCallback((l: Locale) => setStoredLocale(l), [setStoredLocale]);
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

