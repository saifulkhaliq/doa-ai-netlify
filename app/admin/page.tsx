'use client';

import { useEffect, useState } from 'react';
import CorpusManager from '@/components/admin/CorpusManager';
import UsageDashboard from '@/components/admin/UsageDashboard';
import AiConfigPanel from '@/components/admin/AiConfigPanel';
import QuoteList from '@/components/admin/QuoteList';

type Tab = 'ai' | 'korpus' | 'kutipan';

export default function Admin() {
  const [token, setToken] = useState('');
  const [masuk, setMasuk] = useState(false);
  const [tokenError, setTokenError] = useState('');
  const [tab, setTab] = useState<Tab>('ai');

  useEffect(() => {
    fetch('/api/admin/settings').then((res) => {
      if (res.ok) setMasuk(true);
    });
  }, []);

  async function login(e: React.FormEvent) {
    e.preventDefault();
    setTokenError('');
    const res = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token }),
    });
    if (!res.ok) {
      setTokenError('Token salah atau halaman admin belum diaktifkan.');
      return;
    }
    setToken('');
    setMasuk(true);
  }

  async function keluar() {
    await fetch('/api/admin/logout', { method: 'POST' });
    setMasuk(false);
  }

  if (!masuk) {
    return (
      <div className="pt-10 sm:pt-14 max-w-xl mx-auto px-4">
        <h1 className="text-2xl font-bold text-heading">Admin DOA-AI</h1>
        <p className="text-sm text-muted mt-2">Masuk dengan token admin untuk mengelola.</p>
        <form onSubmit={login} className="mt-6 space-y-4">
          <div>
            <label htmlFor="token" className="block text-sm font-semibold mb-1.5">
              Token admin
            </label>
            <input
              id="token"
              type="password"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              autoComplete="off"
              className="w-full rounded-xl border border-line bg-paper px-4 py-3 focus:outline-none focus:ring-2 focus:ring-brand"
            />
          </div>
          {tokenError && <p className="text-sm text-red-700">{tokenError}</p>}
          <button
            type="submit"
            className="w-full px-5 py-3.5 rounded-xl bg-brand text-heading font-semibold hover:bg-brand-hover transition-colors min-h-[48px] cursor-pointer"
          >
            Masuk
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="pt-10 sm:pt-14 max-w-xl mx-auto px-4 pb-16">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-heading">Admin DOA-AI</h1>
        <button
          type="button"
          onClick={keluar}
          className="text-sm font-medium text-muted hover:text-heading px-3 py-2 cursor-pointer"
        >
          Keluar
        </button>
      </div>

      {/* Navigasi tab */}
      <div className="mt-6 flex flex-wrap gap-2 border-b border-line">
        {(
          [
            { id: 'ai', label: 'AI' },
            { id: 'korpus', label: 'Korpus Doa' },
            { id: 'kutipan', label: 'Kutipan' },
          ] as Array<{ id: Tab; label: string }>
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            aria-pressed={tab === t.id}
            className={`px-5 py-3 text-sm font-semibold border-b-2 -mb-px transition-colors cursor-pointer ${
              tab === t.id
                ? 'border-brand text-accent'
                : 'border-transparent text-muted hover:text-heading'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="mt-6">
        {tab === 'ai' && (
          <>
            <AiConfigPanel />
            <UsageDashboard />
          </>
        )}
        {tab === 'korpus' && <CorpusManager />}
        {tab === 'kutipan' && <QuoteList />}
      </div>
    </div>
  );
}

