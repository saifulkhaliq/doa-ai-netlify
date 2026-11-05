'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import type { PublicDoa } from './DoaCard';
import { useLocale } from './LocaleContext';
import { SearchFailure, searchPrayers } from '@/lib/prayer-search-client';

type Status = 'idle' | 'loading' | 'hasil' | 'tidak_cocok' | 'error';
type SearchContext = {
  situasi: string;
  setSituasi: (value: string) => void;
  status: Status;
  hasil: PublicDoa[];
  pesan: string;
  peringatan: string;
  carikan: (teks?: string) => Promise<void>;
  pendingResultsScroll: boolean;
  consumeResultsScroll: () => void;
};
const Context = createContext<SearchContext | null>(null);

// Shared root layout owns the search, so locale routes cannot reset it or abort it.
// Keep personal situations in memory only; never put them in URLs or browser storage.
export function HomeSearchProvider({ children }: { children: React.ReactNode }) {
  const { locale, t } = useLocale();
  const [situasi, setSituasi] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const [hasil, setHasil] = useState<PublicDoa[]>([]);
  const [pesan, setPesan] = useState('');
  const [tanpaAI, setTanpaAI] = useState(false);
  const [pendingResultsScroll, setPendingResultsScroll] = useState(false);
  const consumeResultsScroll = useCallback(() => setPendingResultsScroll(false), []);
  const peringatan = tanpaAI ? t.warn_fallback : '';
  const request = useRef<AbortController | null>(null);
  useEffect(() => () => request.current?.abort(), []);

  async function carikan(teks?: string) {
    const query = (teks ?? situasi).trim();
    if (query.length < 3 || query.length > 500) return;
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setSituasi(query);
    setStatus('loading');
    setPendingResultsScroll(false);
    setTanpaAI(false);
    try {
      const data = await searchPrayers(query, locale, controller.signal);
      if (controller.signal.aborted) return;
      setTanpaAI(data.kind === 'results' && data.fallback);
      if (data.kind === 'no_match') {
        setStatus('tidak_cocok');
        setPesan(data.message);
        return;
      }
      setHasil(data.hasil);
      setStatus('hasil');
      setPendingResultsScroll(true);
    } catch (error) {
      if (controller.signal.aborted) return;
      setStatus('error');
      const kind = error instanceof SearchFailure ? error.kind : 'server';
      setPesan(kind === 'rate_limit' ? t.error_rate_limit : kind === 'offline' ? t.error_offline : kind === 'timeout' ? t.error_timeout : kind === 'network' ? t.error_network : kind === 'input' ? t.error_short : t.error_service);
    }
  }

  return <Context.Provider value={{ situasi, setSituasi, status, hasil, pesan, peringatan, carikan, pendingResultsScroll, consumeResultsScroll }}>{children}</Context.Provider>;
}

export function useHomeSearch() {
  const value = useContext(Context);
  if (!value) throw new Error('Home search requires HomeSearchProvider');
  return value;
}
