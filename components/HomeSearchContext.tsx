'use client';

import { createContext, useContext, useEffect, useRef, useState } from 'react';
import type { PublicDoa } from './DoaCard';
import { useLocale } from './LocaleContext';

type Status = 'idle' | 'loading' | 'hasil' | 'tidak_cocok' | 'error';
type SearchContext = {
  situasi: string;
  setSituasi: (value: string) => void;
  status: Status;
  hasil: PublicDoa[];
  pesan: string;
  peringatan: string;
  carikan: (teks?: string) => Promise<void>;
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
    setTanpaAI(false);
    try {
      const res = await fetch('/api/doa', {
        method: 'POST',
        signal: controller.signal,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ situasi: query, locale }),
      });
      const data = await res.json();
      if (controller.signal.aborted) return;
      if (!res.ok) {
        setStatus('error');
        setPesan(data?.error ?? t.error_title);
        return;
      }
      if (data.tidak_cocok) {
        setStatus('tidak_cocok');
        setPesan(data.pesan ?? '');
        return;
      }
      const daftar: PublicDoa[] = data.hasil ?? [];
      setHasil(daftar);
      setTanpaAI(data.mode === 'tanpa_ai');

      setStatus('hasil');
    } catch {
      if (controller.signal.aborted) return;
      setStatus('error');
      setPesan(t.error_offline);
    }
  }

  return <Context.Provider value={{ situasi, setSituasi, status, hasil, pesan, peringatan, carikan }}>{children}</Context.Provider>;
}

export function useHomeSearch() {
  const value = useContext(Context);
  if (!value) throw new Error('Home search requires HomeSearchProvider');
  return value;
}
