'use client';

import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { Locale } from '@/lib/i18n';
import { STRINGS, type Strings } from '@/lib/i18n';

const KEY = 'doa-ai-locale';
/** Negara yang default-nya berbahasa Indonesia. */
const ID_COUNTRIES = new Set(['ID', 'MY', 'BN']);

async function detectLocale(): Promise<Locale> {
  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 4000);
    const res = await fetch('https://ipapi.co/country_code/', { signal: ctrl.signal });
    clearTimeout(t);
    if (!res.ok) return 'id';
    const code = (await res.text()).trim().toUpperCase();
    return ID_COUNTRIES.has(code) ? 'id' : 'en';
  } catch {
    return 'id';
  }
}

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

export function LocaleProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>('id');
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem(KEY) as Locale | null;
    if (saved === 'id' || saved === 'en') {
      setLocaleState(saved);
      setReady(true);
      return;
    }
    detectLocale().then((l) => {
      setLocaleState(l);
      localStorage.setItem(KEY, l);
      setReady(true);
    });
  }, []);

  const setLocale = useCallback((l: Locale) => {
    setLocaleState(l);
    localStorage.setItem(KEY, l);
  }, []);

  return (
    <Ctx.Provider value={{ locale, t: STRINGS[locale], setLocale, ready }}>
      {children}
    </Ctx.Provider>
  );
}

export function useLocale(): LocaleCtx {
  return useContext(Ctx);
}
