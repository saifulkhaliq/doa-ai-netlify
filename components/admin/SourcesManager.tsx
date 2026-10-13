"use client";

import { useEffect, useState } from "react";

interface Sumber {
  label: string;
  url: string;
  desc?: string;
  aktif: boolean;
}

const inputCls =
  "w-full rounded-xl border border-sand bg-ivory px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-deep";

export default function SourcesManager() {
  const [daftar, setDaftar] = useState<Sumber[]>([]);
  const [origin, setOrigin] = useState<string | null>(null);
  const [memuat, setMemuat] = useState(true);

  const [label, setLabel] = useState("");
  const [url, setUrl] = useState("");
  const [desc, setDesc] = useState("");

  const [error, setError] = useState("");
  const [ok, setOk] = useState("");
  const [menyimpan, setMenyimpan] = useState(false);

  useEffect(() => {
    fetch("/api/admin/sources")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d) {
          setDaftar(d.sources ?? []);
          setOrigin(d.origin ?? null);
        }
      })
      .finally(() => setMemuat(false));
  }, []);

  function tambah(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const l = label.trim();
    const u = url.trim();
    if (!l || !u) {
      setError("Label dan URL wajib diisi.");
      return;
    }
    if (daftar.some((s) => s.url.toLowerCase() === u.toLowerCase())) {
      setError("URL sudah ada di daftar.");
      return;
    }
    setDaftar([...daftar, { label: l, url: u, desc: desc.trim() || undefined, aktif: true }]);
    setLabel("");
    setUrl("");
    setDesc("");
    setOk("");
  }

  function hapus(urlHapus: string) {
    setDaftar(daftar.filter((s) => s.url !== urlHapus));
    setOk("");
  }

  function toggle(urlToggle: string) {
    setDaftar(daftar.map((s) => (s.url === urlToggle ? { ...s, aktif: !s.aktif } : s)));
    setOk("");
  }

  async function simpan() {
    setError("");
    setOk("");
    setMenyimpan(true);
    try {
      const res = await fetch("/api/admin/sources", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sources: daftar }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error ?? "Gagal menyimpan.");
        return;
      }
      setDaftar(data.sources ?? []);
      setOrigin(data.origin ?? null);
      setOk("Daftar sumber tersimpan.");
    } catch {
      setError("Tidak dapat terhubung ke server.");
    } finally {
      setMenyimpan(false);
    }
  }

  if (memuat) {
    return (
      <div className="mt-8 bg-white rounded-2xl border border-sand p-6 text-sm text-muted-ink">
        Memuat daftar sumber…
      </div>
    );
  }

  return (
    <section className="mt-8">
      <h2 className="text-xl font-bold text-emerald-ink">Sumber rujukan</h2>
      <p className="mt-1.5 text-sm text-muted-ink leading-relaxed">
        Daftar situs sumber terpercaya untuk acuan tim penelaah. Hanya dipakai di backend,
        tidak ditampilkan di aplikasi publik.
        {origin && (
          <>
            {" "}Sumber data saat ini:{" "}
            <span className="font-semibold">
              {origin === "env"
                ? "environment variable"
                : origin === "file"
                  ? "panel admin (terenkripsi)"
                  : "bawaan repo"}
            </span>
            .
          </>
        )}
      </p>

      {origin === "env" ? (
        <div className="mt-4 rounded-2xl border border-sand bg-white p-6 text-sm text-muted-ink leading-relaxed">
          Daftar sumber sedang diambil dari environment variable{" "}
          <code className="bg-ivory px-1.5 py-0.5 rounded">SUMBER_RUJUKAN_JSON</code> dan tidak
          dapat diubah lewat panel ini.
        </div>
      ) : (
        <>
          <div className="mt-4 space-y-3">
            {daftar.length === 0 && (
              <p className="text-sm text-muted-ink bg-white rounded-2xl border border-sand p-5">
                Daftar masih kosong.
              </p>
            )}
            {daftar.map((s) => (
              <div
                key={s.url}
                className={`bg-white rounded-2xl border p-4 flex items-start gap-3 ${
                  s.aktif ? "border-sand" : "border-sand opacity-60"
                }`}
              >
                <label className="flex items-center pt-1 cursor-pointer" title={s.aktif ? "Nonaktifkan" : "Aktifkan"}>
                  <input
                    type="checkbox"
                    checked={s.aktif}
                    onChange={() => toggle(s.url)}
                    className="w-5 h-5 accent-emerald-700 cursor-pointer"
                    aria-label={`Aktif: ${s.label}`}
                  />
                </label>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-emerald-ink text-sm">{s.label}</p>
                  <p className="text-xs text-muted-ink truncate">{s.url}</p>
                  {s.desc && <p className="text-xs text-muted-ink mt-0.5">{s.desc}</p>}
                  {!s.aktif && (
                    <p className="text-xs text-amber-700 font-medium mt-1">Nonaktif — tidak dipakai sebagai acuan.</p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => hapus(s.url)}
                  className="text-sm font-medium text-red-700 hover:text-red-900 px-2 py-1.5 cursor-pointer shrink-0"
                >
                  Hapus
                </button>
              </div>
            ))}
          </div>

          <form onSubmit={tambah} className="mt-4 bg-white rounded-2xl border border-sand p-5 space-y-4">
            <p className="text-sm font-bold text-emerald-ink">Tambah sumber baru</p>
            <div>
              <label htmlFor="src-label" className="block text-sm font-semibold mb-1.5">
                Label <span className="text-red-700">*</span>
              </label>
              <input
                id="src-label"
                type="text"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                placeholder="mis. Kemenag RI"
                autoComplete="off"
                className={inputCls}
              />
            </div>
            <div>
              <label htmlFor="src-url" className="block text-sm font-semibold mb-1.5">
                URL <span className="text-red-700">*</span>
              </label>
              <input
                id="src-url"
                type="text"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://…"
                autoComplete="off"
                inputMode="url"
                className={inputCls}
              />
            </div>
            <div>
              <label htmlFor="src-desc" className="block text-sm font-semibold mb-1.5">
                Deskripsi <span className="font-normal text-muted-ink">(opsional)</span>
              </label>
              <input
                id="src-desc"
                type="text"
                value={desc}
                onChange={(e) => setDesc(e.target.value)}
                autoComplete="off"
                className={inputCls}
              />
            </div>
            <button
              type="submit"
              className="px-5 py-3 rounded-xl border border-emerald-deep text-emerald-deep text-sm font-semibold hover:bg-emerald-deep hover:text-white transition-colors min-h-[44px] cursor-pointer"
            >
              Tambah ke daftar
            </button>
          </form>

          {error && <p className="mt-3 text-sm text-red-700">{error}</p>}
          {ok && <p className="mt-3 text-sm text-emerald-deep font-medium">{ok}</p>}

          <button
            type="button"
            onClick={simpan}
            disabled={menyimpan}
            className="mt-4 w-full px-5 py-3.5 rounded-xl bg-emerald-deep text-white font-semibold hover:bg-emerald-ink transition-colors disabled:opacity-50 min-h-[48px] cursor-pointer"
          >
            {menyimpan ? "Menyimpan…" : "Simpan daftar sumber"}
          </button>
        </>
      )}
    </section>
  );
}
