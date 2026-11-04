'use client';

import { useEffect, useState } from 'react';

interface ProviderStatus {
  enabled: boolean;
  slot?: number;
  name: string;
  model: string;
  baseUrl: string;
  apiKeyLast4?: string;
  orgIdSet: boolean;
}

interface Status {
  configured: boolean;
  source: 'env' | 'file' | null;
  providers: ProviderStatus[];
  filePersistent: boolean;
  adminEnabled: boolean;
  priorityEditable: boolean;
}

interface ProviderForm {
  name: string;
  apiKey: string;
  orgId: string;
  baseUrl: string;
  model: string;
}

const KOSONG: ProviderForm = { name: '', apiKey: '', orgId: '', baseUrl: '', model: '' };
const MODEL_SARAN = [
  'gpt-4o-mini',
  'gpt-4o',
  'o4-mini',
  'openai/gpt-5',
  'openai/gpt-5-mini',
  'google/gemini-3.1-pro-preview',
];

function ProviderCard({
  index,
  value,
  onChange,
  utama,
}: {
  index: number;
  value: ProviderForm;
  onChange: (v: ProviderForm) => void;
  utama: boolean;
}) {
  const set = (k: keyof ProviderForm) => (e: React.ChangeEvent<HTMLInputElement>) =>
    onChange({ ...value, [k]: e.target.value });
  const idp = (k: string) => `p${index}-${k}`;
  const inputCls =
    'w-full rounded-xl border border-line bg-paper px-4 py-3 focus:outline-none focus:ring-2 focus:ring-brand';
  return (
    <fieldset className="rounded-2xl border border-line p-5 space-y-4">
      <legend className="px-2 text-sm font-bold text-heading">
        Provider {index + 1}
        {utama ? (
          <span className="ml-2 rounded-full bg-brand text-heading text-xs font-semibold px-2.5 py-0.5">
            Utama
          </span>
        ) : (
          <span className="ml-2 text-xs font-normal text-muted">(cadangan, opsional)</span>
        )}
      </legend>

      <div>
        <label htmlFor={idp('name')} className="block text-sm font-semibold mb-1.5">
          Nama <span className="font-normal text-muted">(opsional, mis. ZenMux)</span>
        </label>
        <input id={idp('name')} type="text" value={value.name} onChange={set('name')} autoComplete="off" className={inputCls} />
      </div>

      <div>
        <label htmlFor={idp('apiKey')} className="block text-sm font-semibold mb-1.5">
          API Key {utama && <span className="text-red-700">*</span>}
        </label>
        <input
          id={idp('apiKey')}
          type="password"
          value={value.apiKey}
          onChange={set('apiKey')}
          placeholder="sk-…"
          autoComplete="off"
          className={inputCls}
        />
      </div>

      <div>
        <label htmlFor={idp('orgId')} className="block text-sm font-semibold mb-1.5">
          Organization ID <span className="font-normal text-muted">(opsional)</span>
        </label>
        <input id={idp('orgId')} type="text" value={value.orgId} onChange={set('orgId')} placeholder="org-…" autoComplete="off" className={inputCls} />
      </div>

      <div>
        <label htmlFor={idp('baseUrl')} className="block text-sm font-semibold mb-1.5">
          Base URL {utama && <span className="text-red-700">*</span>}
        </label>
        <input
          id={idp('baseUrl')}
          type="text"
          value={value.baseUrl}
          onChange={set('baseUrl')}
          placeholder="https://api.openai.com/v1"
          autoComplete="off"
          className={inputCls}
        />
        <p className="mt-1.5 text-xs text-muted">
          Endpoint yang kompatibel dengan OpenAI. Contoh ZenMux: https://zenmux.ai/api/v1
        </p>
      </div>

      <div>
        <label htmlFor={idp('model')} className="block text-sm font-semibold mb-1.5">
          Model {utama && <span className="text-red-700">*</span>}
        </label>
        <input
          id={idp('model')}
          type="text"
          value={value.model}
          onChange={set('model')}
          placeholder="gpt-4o-mini"
          autoComplete="off"
          list="model-saran"
          className={inputCls}
        />
      </div>
    </fieldset>
  );
}

export default function AiConfigPanel() {
  const [status, setStatus] = useState<Status | null>(null);
  const [forms, setForms] = useState<ProviderForm[]>([KOSONG, KOSONG, KOSONG]);
  const [simpanError, setSimpanError] = useState('');
  const [simpanOk, setSimpanOk] = useState('');
  const [menyimpan, setMenyimpan] = useState(false);

  async function muatStatus(): Promise<Status | null> {
    const res = await fetch('/api/admin/settings');
    if (!res.ok) return null;
    const data = await res.json();
    return data.status as Status;
  }

  useEffect(() => {
    muatStatus().then((s) => {
      if (s) setStatus(s);
    });
  }, []);

  function pindahProvider(index: number, delta: number) {
    if (!status) return;
    const providers = [...status.providers];
    const target = index + delta;
    [providers[index], providers[target]] = [providers[target], providers[index]];
    setStatus({ ...status, providers });
    setSimpanOk('');
    setSimpanError('');
  }

  async function simpanPrioritas() {
    setSimpanError('');
    setSimpanOk('');
    setMenyimpan(true);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          providerOrder: status?.providers.map(provider => provider.slot),
          disabledSlots: status?.providers.filter(provider => !provider.enabled).map(provider => provider.slot),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSimpanError(data.error ?? 'Gagal menyimpan prioritas.');
        return;
      }
      setStatus(data.status);
      setSimpanOk('Pengaturan AI tersimpan untuk pencarian berikutnya.');
    } catch {
      setSimpanError('Gagal terhubung ke server.');
    } finally {
      setMenyimpan(false);
    }
  }

  async function simpan(e: React.FormEvent) {
    e.preventDefault();
    setSimpanError('');
    setSimpanOk('');
    setMenyimpan(true);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ providers: forms }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSimpanError(data?.error ?? 'Gagal menyimpan.');
        return;
      }
      setSimpanOk('Konfigurasi tersimpan. API Key tidak pernah ditampilkan ulang secara penuh.');
      const s = await muatStatus();
      if (s) setStatus(s);
    } catch {
      setSimpanError('Gagal terhubung ke server.');
    } finally {
      setMenyimpan(false);
    }
  }

  return (
    <div>
      <h2 className="text-lg font-bold text-heading mb-4">Konfigurasi AI</h2>

      <datalist id="model-saran">
        {MODEL_SARAN.map((m) => (
          <option key={m} value={m} />
        ))}
      </datalist>

      {status && (
        <div className="rounded-2xl border border-line bg-surface p-5 text-sm space-y-1.5">
          <p>
            <span className="font-semibold">Status:</span>{' '}
            {status.configured ? (
              <span className="text-accent font-semibold">Terkonfigurasi</span>
            ) : (
              <span className="text-red-700 font-semibold">{status.providers.length ? 'AI tidak aktif' : 'Belum dikonfigurasi'}</span>
            )}
          </p>
          {status.providers.length > 0 && (
            <>
              <p>
                <span className="font-semibold">Sumber:</span>{' '}
                {status.source === 'env' ? 'Environment variable' : 'Panel admin (terenkripsi)'}
              </p>
              <div className="pt-1 space-y-2">
                {status.providers.map((p, i) => (
                  <div key={p.slot ?? i} className="rounded-xl bg-paper border border-line px-3.5 py-2.5">
                    <p className="font-semibold">
                      {i + 1}. {p.name}
                      {p.enabled && status.providers.findIndex(provider => provider.enabled) === i && <span className="ml-2 text-xs font-normal text-muted">(utama)</span>}
                    </p>
                    <p className="text-muted text-[13px] mt-0.5">
                      {p.model} · {p.baseUrl}
                    </p>
                    <p className="text-muted text-[13px]">
                      API Key: {p.apiKeyLast4} (disamarkan)
                      {p.orgIdSet ? ' · Org ID terisi' : ''}
                    </p>
                    {status.priorityEditable && (
                      <label className="reading-toggle mt-2">
                        <input type="checkbox" checked={p.enabled} disabled={menyimpan} onChange={e => {
                          const enabled = e.target.checked;
                          setStatus({ ...status, providers: status.providers.map(provider => provider.slot === p.slot ? { ...provider, enabled } : provider) });
                          setSimpanOk('');
                          setSimpanError('');
                        }} />
                        Aktifkan {p.name}
                      </label>
                    )}
                    {status.priorityEditable && status.providers.length > 1 && (
                      <div className="flex gap-2 mt-2">
                        <button type="button" className="reader-button" aria-label={`Naikkan prioritas ${p.name}`} disabled={menyimpan || i === 0} onClick={() => pindahProvider(i, -1)}>Naik</button>
                        <button type="button" className="reader-button" aria-label={`Turunkan prioritas ${p.name}`} disabled={menyimpan || i === status.providers.length - 1} onClick={() => pindahProvider(i, 1)}>Turun</button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
              <p className="text-xs text-muted pt-1">
                Bila provider utama gagal (timeout, 429, 5xx, atau auth), permintaan otomatis
                dialihkan ke provider cadangan berikutnya dalam satu anggaran waktu.
              </p>
            </>
          )}
          {!status.filePersistent && status.source === 'file' && (
            <p className="text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 mt-2">
              Perhatian: penyimpanan file di lingkungan ini tidak persisten. Untuk produksi,
              gunakan environment variable.
            </p>
          )}
        </div>
      )}

      {status?.source === 'env' ? (
        <div className="mt-6 rounded-2xl border border-line bg-surface p-6 text-sm text-muted leading-relaxed">
          <p>API key, model, dan endpoint diatur melalui Environment Variables di Netlify.</p>
          {status.priorityEditable && (
            <button type="button" className="reader-button mt-3" disabled={menyimpan} onClick={simpanPrioritas}>
              {menyimpan ? 'Menyimpan…' : 'Simpan pengaturan AI'}
            </button>
          )}
          {!status.priorityEditable && <p className="mt-2">Pengaturan provider tidak dapat dimuat. Pencarian langsung tetap tersedia.</p>}
          {simpanError && <p role="alert" className="text-red-700 mt-2">{simpanError}</p>}
          {simpanOk && <p role="status" className="text-accent mt-2">{simpanOk}</p>}
        </div>
      ) : (
        <form onSubmit={simpan} className="mt-6 space-y-5">
          {forms.map((f, i) => (
            <div key={i} className="bg-surface rounded-2xl border border-line p-1">
              <ProviderCard
                index={i}
                value={f}
                utama={i === 0}
                onChange={(v) => setForms(forms.map((x, j) => (j === i ? v : x)))}
              />
            </div>
          ))}

          <p className="text-xs text-muted leading-relaxed px-1">
            Provider 1 wajib diisi. Provider 2 dan 3 opsional sebagai cadangan: isi semua
            kolomnya atau kosongkan semua. API Key disimpan terenkripsi di server dan tidak
            pernah ditampilkan ulang secara penuh.
          </p>

          {simpanError && <p className="text-sm text-red-700">{simpanError}</p>}
          {simpanOk && <p className="text-sm text-accent font-medium">{simpanOk}</p>}

          <button
            type="submit"
            disabled={menyimpan}
            className="w-full px-5 py-3.5 rounded-xl bg-brand text-heading font-semibold hover:bg-brand-hover transition-colors disabled:opacity-50 min-h-[48px] cursor-pointer"
          >
            {menyimpan ? 'Menyimpan…' : 'Simpan konfigurasi'}
          </button>
        </form>
      )}
    </div>
  );
}

