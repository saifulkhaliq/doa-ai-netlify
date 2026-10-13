"use client";

import { useEffect, useState } from "react";

interface Status {
  configured: boolean;
  source: "env" | "file" | null;
  model?: string;
  baseUrl?: string;
  apiKeyLast4?: string;
  orgIdSet: boolean;
  filePersistent: boolean;
  adminEnabled: boolean;
}

const MODEL_OPSI = ["gpt-4o-mini", "gpt-4o", "o4-mini"];

export default function Admin() {
  const [token, setToken] = useState("");
  const [masuk, setMasuk] = useState(false);
  const [tokenError, setTokenError] = useState("");
  const [status, setStatus] = useState<Status | null>(null);

  const [apiKey, setApiKey] = useState("");
  const [orgId, setOrgId] = useState("");
  const [baseUrl, setBaseUrl] = useState("https://api.openai.com/v1");
  const [model, setModel] = useState("gpt-4o-mini");
  const [modelCustom, setModelCustom] = useState("");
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
        if (s.baseUrl) setBaseUrl(s.baseUrl);
        if (s.model) {
          if (MODEL_OPSI.includes(s.model)) setModel(s.model);
          else {
            setModel("custom");
            setModelCustom(s.model);
          }
        }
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
      if (s.baseUrl) setBaseUrl(s.baseUrl);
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
        body: JSON.stringify({
          apiKey,
          orgId,
          baseUrl,
          model: model === "custom" ? modelCustom : model,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSimpanError(data?.error ?? "Gagal menyimpan.");
        return;
      }
      setStatus(data.status);
      setApiKey("");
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
              <p>
                <span className="font-semibold">Model:</span> {status.model}
              </p>
              <p>
                <span className="font-semibold">API Key:</span> {status.apiKeyLast4} (disamarkan)
              </p>
              <p>
                <span className="font-semibold">Organization ID:</span>{" "}
                {status.orgIdSet ? "Terisi" : "Tidak diisi"}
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
          panel ini. Ubah melalui dashboard Vercel (Settings → Environment Variables).
        </div>
      ) : (
        <form onSubmit={simpan} className="mt-6 bg-white rounded-2xl border border-sand p-6 space-y-5">
          <div>
            <label htmlFor="apiKey" className="block text-sm font-semibold mb-1.5">
              API Key <span className="text-red-700">*</span>
            </label>
            <input
              id="apiKey"
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder={status?.configured ? "Kosongkan untuk tidak mengubah" : "sk-…"}
              autoComplete="off"
              className="w-full rounded-xl border border-sand bg-ivory px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-deep"
            />
            <p className="mt-1.5 text-xs text-muted-ink">
              Disimpan terenkripsi di server dan tidak pernah dikirim ke browser selain
              status samaran.
            </p>
          </div>

          <div>
            <label htmlFor="orgId" className="block text-sm font-semibold mb-1.5">
              Organization ID <span className="font-normal text-muted-ink">(opsional)</span>
            </label>
            <input
              id="orgId"
              type="text"
              value={orgId}
              onChange={(e) => setOrgId(e.target.value)}
              placeholder="org-…"
              autoComplete="off"
              className="w-full rounded-xl border border-sand bg-ivory px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-deep"
            />
          </div>

          <div>
            <label htmlFor="baseUrl" className="block text-sm font-semibold mb-1.5">
              Base URL <span className="text-red-700">*</span>
            </label>
            <input
              id="baseUrl"
              type="text"
              value={baseUrl}
              onChange={(e) => setBaseUrl(e.target.value)}
              autoComplete="off"
              className="w-full rounded-xl border border-sand bg-ivory px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-deep"
            />
            <p className="mt-1.5 text-xs text-muted-ink">
              Endpoint yang kompatibel dengan OpenAI. Default: https://api.openai.com/v1
            </p>
          </div>

          <div>
            <label htmlFor="model" className="block text-sm font-semibold mb-1.5">
              Model <span className="text-red-700">*</span>
            </label>
            <select
              id="model"
              value={model}
              onChange={(e) => setModel(e.target.value)}
              className="w-full rounded-xl border border-sand bg-ivory px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-deep min-h-[48px]"
            >
              {MODEL_OPSI.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
              <option value="custom">Lainnya (tulis manual)…</option>
            </select>
            {model === "custom" && (
              <input
                type="text"
                value={modelCustom}
                onChange={(e) => setModelCustom(e.target.value)}
                placeholder="nama-model"
                autoComplete="off"
                className="mt-2 w-full rounded-xl border border-sand bg-ivory px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-deep"
              />
            )}
          </div>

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
    </div>
  );
}
