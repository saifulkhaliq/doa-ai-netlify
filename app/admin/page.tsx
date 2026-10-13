"use client";

import { useEffect, useState } from "react";
import CorpusManager from "@/components/admin/CorpusManager";
import UsageDashboard from "@/components/admin/UsageDashboard";

interface ProviderStatus {
  name: string;
  model: string;
  baseUrl: string;
  apiKeyLast4?: string;
  orgIdSet: boolean;
}

interface Status {
  configured: boolean;
  source: "env" | "file" | null;
  providers: ProviderStatus[];
  filePersistent: boolean;
  adminEnabled: boolean;
}

interface ProviderForm {
  name: string;
  apiKey: string;
  orgId: string;
  baseUrl: string;
  model: string;
}

const KOSONG: ProviderForm = { name: "", apiKey: "", orgId: "", baseUrl: "", model: "" };
const MAX = 3;
const MODEL_SARAN = [
  "gpt-4o-mini",
  "gpt-4o",
  "o4-mini",
  "openai/gpt-5",
  "openai/gpt-5-mini",
  "google/gemini-3.1-pro-preview",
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
    "w-full rounded-xl border border-sand bg-ivory px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-deep";
  return (
    <fieldset className="rounded-2xl border border-sand p-5 space-y-4">
      <legend className="px-2 text-sm font-bold text-emerald-ink">
        Provider {index + 1}
        {utama ? (
          <span className="ml-2 rounded-full bg-emerald-deep text-white text-xs font-semibold px-2.5 py-0.5">
            Utama
          </span>
        ) : (
          <span className="ml-2 text-xs font-normal text-muted-ink">(cadangan, opsional)</span>
        )}
      </legend>

      <div>
        <label htmlFor={idp("name")} className="block text-sm font-semibold mb-1.5">
          Nama <span className="font-normal text-muted-ink">(opsional, mis. ZenMux)</span>
        </label>
        <input id={idp("name")} type="text" value={value.name} onChange={set("name")} autoComplete="off" className={inputCls} />
      </div>

      <div>
        <label htmlFor={idp("apiKey")} className="block text-sm font-semibold mb-1.5">
          API Key {utama && <span className="text-red-700">*</span>}
        </label>
        <input
          id={idp("apiKey")}
          type="password"
          value={value.apiKey}
          onChange={set("apiKey")}
          placeholder="sk-…"
          autoComplete="off"
          className={inputCls}
        />
      </div>

      <div>
        <label htmlFor={idp("orgId")} className="block text-sm font-semibold mb-1.5">
          Organization ID <span className="font-normal text-muted-ink">(opsional)</span>
        </label>
        <input id={idp("orgId")} type="text" value={value.orgId} onChange={set("orgId")} placeholder="org-…" autoComplete="off" className={inputCls} />
      </div>

      <div>
        <label htmlFor={idp("baseUrl")} className="block text-sm font-semibold mb-1.5">
          Base URL {utama && <span className="text-red-700">*</span>}
        </label>
        <input
          id={idp("baseUrl")}
          type="text"
          value={value.baseUrl}
          onChange={set("baseUrl")}
          placeholder="https://api.openai.com/v1"
          autoComplete="off"
          className={inputCls}
        />
        <p className="mt-1.5 text-xs text-muted-ink">
          Endpoint yang kompatibel dengan OpenAI. Contoh ZenMux: https://zenmux.ai/api/v1
        </p>
      </div>

      <div>
        <label htmlFor={idp("model")} className="block text-sm font-semibold mb-1.5">
          Model {utama && <span className="text-red-700">*</span>}
        </label>
        <input
          id={idp("model")}
          type="text"
          value={value.model}
          onChange={set("model")}
          placeholder="gpt-4o-mini"
          autoComplete="off"
          list="model-saran"
          className={inputCls}
        />
      </div>
    </fieldset>
  );
}

export default function Admin() {
  const [token, setToken] = useState("");
  const [masuk, setMasuk] = useState(false);
  const [tokenError, setTokenError] = useState("");
  const [status, setStatus] = useState<Status | null>(null);

  const [forms, setForms] = useState<ProviderForm[]>([KOSONG, KOSONG, KOSONG]);
  const [simpanError, setSimpanError] = useState("");
  const [simpanOk, setSimpanOk] = useState("");
  const [menyimpan, setMenyimpan] = useState(false);

  async function muatStatus(): Promise<Status | null> {
    const res = await fetch("/api/admin/settings");
    if (!res.ok) return null;
    const data = await res.json();
    return data.status as Status;
  }

  useEffect(() => {
    muatStatus().then((s) => {
      if (s) {
        setStatus(s);
        setMasuk(true);
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function login(e: React.FormEvent) {
    e.preventDefault();
    setTokenError("");
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    });
    if (!res.ok) {
      setTokenError("Token salah atau halaman admin belum diaktifkan.");
      return;
    }
    setToken("");
    const s = await muatStatus();
    if (s) {
      setStatus(s);
      setMasuk(true);
    }
  }

  async function simpan(e: React.FormEvent) {
    e.preventDefault();
    setSimpanError("");
    setSimpanOk("");
    setMenyimpan(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ providers: forms }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSimpanError(data?.error ?? "Gagal menyimpan.");
        return;
      }
      setStatus(data.status);
      setForms([KOSONG, KOSONG, KOSONG]);
      setSimpanOk("Konfigurasi tersimpan. API Key tidak pernah ditampilkan ulang secara penuh.");
    } catch {
      setSimpanError("Tidak dapat terhubung ke server.");
    } finally {
      setMenyimpan(false);
    }
  }

  async function keluar() {
    await fetch("/api/admin/logout", { method: "POST" });
    setMasuk(false);
    setStatus(null);
  }

  if (!masuk) {
    return (
      <div className="pt-14 max-w-sm mx-auto">
        <h1 className="text-2xl font-bold text-emerald-ink">Admin DOA-AI</h1>
        <p className="mt-2 text-sm text-muted-ink">Masukkan token admin untuk mengelola konfigurasi.</p>
        <form onSubmit={login} className="mt-6 bg-white rounded-2xl border border-sand p-6 space-y-4">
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
              className="w-full rounded-xl border border-sand bg-ivory px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-deep"
            />
          </div>
          {tokenError && <p className="text-sm text-red-700">{tokenError}</p>}
          <button
            type="submit"
            className="w-full px-5 py-3 rounded-xl bg-emerald-deep text-white font-semibold hover:bg-emerald-ink transition-colors min-h-[48px] cursor-pointer"
          >
            Masuk
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="pt-10 sm:pt-14 max-w-xl">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-emerald-ink">Konfigurasi AI</h1>
        <button
          type="button"
          onClick={keluar}
          className="text-sm font-medium text-muted-ink hover:text-emerald-ink px-3 py-2 cursor-pointer"
        >
          Keluar
        </button>
      </div>

      <datalist id="model-saran">
        {MODEL_SARAN.map((m) => (
          <option key={m} value={m} />
        ))}
      </datalist>

      {status && (
        <div className="mt-4 rounded-2xl border border-sand bg-white p-5 text-sm space-y-1.5">
          <p>
            <span className="font-semibold">Status:</span>{" "}
            {status.configured ? (
              <span className="text-emerald-deep font-semibold">Terkonfigurasi</span>
            ) : (
              <span className="text-red-700 font-semibold">Belum dikonfigurasi</span>
            )}
          </p>
          {status.configured && (
            <>
              <p>
                <span className="font-semibold">Sumber:</span>{" "}
                {status.source === "env" ? "Environment variable" : "Panel admin (terenkripsi)"}
              </p>
              <div className="pt-1 space-y-2">
                {status.providers.map((p, i) => (
                  <div key={i} className="rounded-xl bg-ivory border border-sand px-3.5 py-2.5">
                    <p className="font-semibold">
                      {i + 1}. {p.name}
                      {i === 0 && <span className="ml-2 text-xs font-normal text-muted-ink">(utama)</span>}
                    </p>
                    <p className="text-muted-ink text-[13px] mt-0.5">
                      {p.model} · {p.baseUrl}
                    </p>
                    <p className="text-muted-ink text-[13px]">
                      API Key: {p.apiKeyLast4} (disamarkan)
                      {p.orgIdSet ? " · Org ID terisi" : ""}
                    </p>
                  </div>
                ))}
              </div>
              <p className="text-xs text-muted-ink pt-1">
                Bila provider utama gagal (timeout, 429, 5xx, atau auth), permintaan otomatis
                dialihkan ke provider cadangan berikutnya dalam satu anggaran waktu.
              </p>
            </>
          )}
          {!status.filePersistent && status.source === "file" && (
            <p className="text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 mt-2">
              Perhatian: penyimpanan file di lingkungan ini tidak persisten. Untuk produksi,
              gunakan environment variable.
            </p>
          )}
        </div>
      )}

      {status?.source === "env" ? (
        <div className="mt-6 rounded-2xl border border-sand bg-white p-6 text-sm text-muted-ink leading-relaxed">
          Konfigurasi sedang diambil dari environment variable dan tidak dapat diubah lewat
          panel ini. Ubah melalui dashboard Netlify (Site settings → Environment variables).
        </div>
      ) : (
        <form onSubmit={simpan} className="mt-6 space-y-5">
          {forms.map((f, i) => (
            <div key={i} className="bg-white rounded-2xl border border-sand p-1">
              <ProviderCard
                index={i}
                value={f}
                utama={i === 0}
                onChange={(v) => setForms(forms.map((x, j) => (j === i ? v : x)))}
              />
            </div>
          ))}

          <p className="text-xs text-muted-ink leading-relaxed px-1">
            Provider 1 wajib diisi. Provider 2 dan 3 opsional sebagai cadangan: isi semua
            kolomnya atau kosongkan semua. API Key disimpan terenkripsi di server dan tidak
            pernah ditampilkan ulang secara penuh.
          </p>

          {simpanError && <p className="text-sm text-red-700">{simpanError}</p>}
          {simpanOk && <p className="text-sm text-emerald-deep font-medium">{simpanOk}</p>}

          <button
            type="submit"
            disabled={menyimpan}
            className="w-full px-5 py-3.5 rounded-xl bg-emerald-deep text-white font-semibold hover:bg-emerald-ink transition-colors disabled:opacity-50 min-h-[48px] cursor-pointer"
          >
            {menyimpan ? "Menyimpan…" : "Simpan konfigurasi"}
          </button>
        </form>
      )}

      <CorpusManager />

      <UsageDashboard />
    </div>
  );
}
