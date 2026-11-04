'use client';

import { useEffect, useState } from 'react';

interface UsageStats {
  total: number;
  sukses: number;
  gagal: number;
  totalTokens: number;
  promptTokens: number;
  completionTokens: number;
  rataLatensi: number;
  perProvider: Record<string, { permintaan: number; sukses: number; token: number; rataLatensi: number }>;
  perHari: Array<{ tanggal: string; permintaan: number; token: number }>;
  perError: Record<string, number>;
  terbaru: Array<{
    waktu: string;
    provider: string;
    model: string;
    token: number;
    latensi: number | null;
    sukses: boolean;
    error: string | null;
  }>;
}

function formatAngka(n: number): string {
  return n.toLocaleString('id-ID');
}

function formatTanggal(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleString('id-ID', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
  } catch {
    return iso;
  }
}

export default function UsageDashboard() {
  const [stats, setStats] = useState<UsageStats | null>(null);
  const [memuat, setMemuat] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/admin/usage')
      .then((r) => r.json())
      .then((d) => {
        if (d.error) setError(d.error);
        else setStats(d);
        setMemuat(false);
      })
      .catch(() => {
        setError('Gagal memuat data penggunaan.');
        setMemuat(false);
      });
  }, []);

  if (memuat) {
    return (
      <div className="mt-6 bg-surface rounded-2xl border border-line p-6">
        <p className="text-sm text-muted">Memuat data penggunaan AI…</p>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="mt-6 bg-surface rounded-2xl border border-line p-6">
        <p className="text-sm text-muted">
          {error || 'Belum ada data.'} Data tercatat otomatis setiap ada permintaan ke AI.
        </p>
      </div>
    );
  }

  const tingkatSukses = stats.total > 0 ? Math.round((stats.sukses / stats.total) * 100) : 0;
  const maxHarian = Math.max(...stats.perHari.map((h) => h.permintaan), 1);

  return (
    <div className="mt-6 bg-surface rounded-2xl border border-line p-6">
      <h2 className="text-lg font-bold text-heading mb-1">Konsumsi AI</h2>
      <p className="text-xs text-muted mb-4">
        Tercatat otomatis setiap permintaan ke provider AI. 1000 permintaan terakhir.
      </p>

      {/* Kartu ringkasan */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
        <div className="rounded-xl bg-paper border border-line p-4">
          <p className="text-xs text-muted font-semibold uppercase tracking-wide">Permintaan</p>
          <p className="text-2xl font-bold text-heading mt-1">{formatAngka(stats.total)}</p>
          <p className="text-xs text-muted mt-0.5">
            {formatAngka(stats.sukses)} sukses · {formatAngka(stats.gagal)} gagal
          </p>
        </div>
        <div className="rounded-xl bg-paper border border-line p-4">
          <p className="text-xs text-muted font-semibold uppercase tracking-wide">Total token</p>
          <p className="text-2xl font-bold text-heading mt-1">{formatAngka(stats.totalTokens)}</p>
          <p className="text-xs text-muted mt-0.5">
            {formatAngka(stats.promptTokens)} in · {formatAngka(stats.completionTokens)} out
          </p>
        </div>
        <div className="rounded-xl bg-paper border border-line p-4">
          <p className="text-xs text-muted font-semibold uppercase tracking-wide">Tingkat sukses</p>
          <p className="text-2xl font-bold text-heading mt-1">{tingkatSukses}%</p>
          <p className="text-xs text-muted mt-0.5">dari {formatAngka(stats.total)} permintaan</p>
        </div>
        <div className="rounded-xl bg-paper border border-line p-4">
          <p className="text-xs text-muted font-semibold uppercase tracking-wide">Rata latensi</p>
          <p className="text-2xl font-bold text-heading mt-1">
            {stats.rataLatensi > 0 ? `${(stats.rataLatensi / 1000).toFixed(1)}s` : '—'}
          </p>
          <p className="text-xs text-muted mt-0.5">per permintaan sukses</p>
        </div>
      </div>

      {/* Per provider */}
      {Object.keys(stats.perProvider).length > 0 && (
        <div className="mb-5">
          <h3 className="text-sm font-bold text-heading mb-2">Per provider</h3>
          <div className="overflow-x-auto rounded-xl border border-line">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-paper text-left">
                  <th className="px-4 py-2.5 font-semibold text-heading">Provider</th>
                  <th className="px-4 py-2.5 font-semibold text-heading text-right">Permintaan</th>
                  <th className="px-4 py-2.5 font-semibold text-heading text-right">Sukses</th>
                  <th className="px-4 py-2.5 font-semibold text-heading text-right">Token</th>
                  <th className="px-4 py-2.5 font-semibold text-heading text-right">Rata latensi</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(stats.perProvider).map(([nama, p]) => (
                  <tr key={nama} className="border-t border-line">
                    <td className="px-4 py-2.5 font-medium">{nama}</td>
                    <td className="px-4 py-2.5 text-right">{formatAngka(p.permintaan)}</td>
                    <td className="px-4 py-2.5 text-right">
                      {formatAngka(p.sukses)} ({p.permintaan > 0 ? Math.round((p.sukses / p.permintaan) * 100) : 0}%)
                    </td>
                    <td className="px-4 py-2.5 text-right">{formatAngka(p.token)}</td>
                    <td className="px-4 py-2.5 text-right">
                      {p.rataLatensi > 0 ? `${(p.rataLatensi / 1000).toFixed(1)}s` : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Grafik harian */}
      {stats.perHari.length > 0 && (
        <div className="mb-5">
          <h3 className="text-sm font-bold text-heading mb-2">14 hari terakhir</h3>
          <div className="flex items-end gap-1.5 h-24 rounded-xl bg-paper border border-line p-3">
            {stats.perHari.map((h) => (
              <div key={h.tanggal} className="flex-1 flex flex-col items-center justify-end h-full" title={`${h.tanggal}: ${h.permintaan} permintaan, ${formatAngka(h.token)} token`}>
                <div
                  className="w-full rounded-t bg-brand/80 min-h-[4px]"
                  style={{ height: `${Math.max(4, (h.permintaan / maxHarian) * 100)}%` }}
                />
                <span className="text-[9px] text-muted mt-1 hidden sm:block">
                  {h.tanggal.slice(8)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Error */}
      {Object.keys(stats.perError).length > 0 && (
        <div className="mb-5">
          <h3 className="text-sm font-bold text-heading mb-2">Jenis kegagalan</h3>
          <div className="flex flex-wrap gap-2">
            {Object.entries(stats.perError)
              .sort((a, b) => b[1] - a[1])
              .map(([tipe, jml]) => (
                <span key={tipe} className="inline-flex items-center rounded-full bg-red-50 border border-red-200 text-red-800 text-xs font-medium px-3 py-1">
                  {tipe}: {formatAngka(jml)}
                </span>
              ))}
          </div>
        </div>
      )}

      {/* Terbaru */}
      {stats.terbaru.length > 0 && (
        <div>
          <h3 className="text-sm font-bold text-heading mb-2">20 permintaan terakhir</h3>
          <div className="overflow-x-auto rounded-xl border border-line">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-paper text-left">
                  <th className="px-4 py-2.5 font-semibold text-heading">Waktu</th>
                  <th className="px-4 py-2.5 font-semibold text-heading">Provider</th>
                  <th className="px-4 py-2.5 font-semibold text-heading text-right">Token</th>
                  <th className="px-4 py-2.5 font-semibold text-heading text-right">Latensi</th>
                  <th className="px-4 py-2.5 font-semibold text-heading">Status</th>
                </tr>
              </thead>
              <tbody>
                {stats.terbaru.map((r, i) => (
                  <tr key={i} className="border-t border-line">
                    <td className="px-4 py-2 text-xs text-muted">{formatTanggal(r.waktu)}</td>
                    <td className="px-4 py-2">{r.provider}</td>
                    <td className="px-4 py-2 text-right">{formatAngka(r.token)}</td>
                    <td className="px-4 py-2 text-right">
                      {r.latensi != null ? `${(r.latensi / 1000).toFixed(1)}s` : '—'}
                    </td>
                    <td className="px-4 py-2">
                      {r.sukses ? (
                        <span className="text-accent font-medium">Sukses</span>
                      ) : (
                        <span className="text-red-700 font-medium" title={r.error ?? ''}>
                          Gagal{r.error ? `: ${r.error}` : ''}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

