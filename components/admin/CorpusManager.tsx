"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import ArabicText from '../ArabicText';

import type { DoaEntry } from '@/lib/corpus';
import { corpusSearchTerms, corpusSearchText, matchesCorpusSearch, normalizeCorpusSearch } from '@/lib/admin-corpus-search';

const inputCls =
  "w-full rounded-xl border border-line bg-paper px-4 py-3 focus:outline-none focus:ring-2 focus:ring-brand text-sm";
const labelCls = "block text-sm font-semibold mb-1.5 text-heading";
const areaCls = inputCls + " min-h-[90px]";

type Tab = "tayang" | "draf";

const PER_HALAMAN = 20;

const FORM_KOSONG: Record<string, string> = {
  id: "",
  judul: "",
  judul_en: "",
  situasi: "",
  situasi_en: "",
  tags: "",
  arab: "",
  transliterasi: "",
  transliterasi_en: "",
  arti: "",
  arti_en: "",
  konteks: "",
  konteks_en: "",
  kitab: "",
  kitab_en: "",
  nomor: "",
  nomor_en: "",
  derajat: "",
  derajat_en: "",
  catatan_sumber: "",
  catatan_en_sumber: "",
  status: "draf",
  catatan_telaah: "",
  ditelaah_oleh: "",
  sumber_asal: "",
  url: "",
  jenis_materi: "doa",
  status_verifikasi: "belum",
  bukti_telaah: "",
  ditelaah_pada: "",
  duplicate_of: "",
  diambil_pada: "",
};

function entryKeForm(e: DoaEntry): Record<string, string> {
  return {
    ...FORM_KOSONG,
    id: e.id,
    judul: e.judul,
    judul_en: e.judul_en,
    situasi: e.situasi,
    situasi_en: e.situasi_en,
    tags: (e.tags ?? []).join(", "),
    arab: e.arab,
    transliterasi: e.transliterasi,
    transliterasi_en: e.transliterasi_en,
    arti: e.arti,
    arti_en: e.arti_en,
    konteks: e.konteks,
    konteks_en: e.konteks_en,
    kitab: e.sumber?.kitab ?? "",
    kitab_en: e.sumber?.kitab_en ?? "",
    nomor: e.sumber?.nomor ?? "",
    nomor_en: e.sumber?.nomor_en ?? "",
    derajat: e.sumber?.derajat ?? "",
    derajat_en: e.sumber?.derajat_en ?? "",
    catatan_sumber: e.sumber?.catatan ?? "",
    catatan_en_sumber: e.sumber?.catatan_en ?? "",
    url: e.sumber.url ?? '',
    jenis_materi: e.jenis_materi ?? 'doa',
    status_verifikasi: e.status_verifikasi ?? 'belum',
    bukti_telaah: (e.bukti_telaah ?? []).map(b => `${b.url} | ${b.catatan}`).join('\n'),
    ditelaah_pada: e.ditelaah_pada ?? '',
    duplicate_of: e.duplicate_of ?? '',
    status: e.status,
    catatan_telaah: e.catatan_telaah ?? "",
    ditelaah_oleh: e.ditelaah_oleh ?? "",
    sumber_asal: e.sumber_asal ?? "",
    diambil_pada: e.diambil_pada ?? "",
  };
}

function formKePerubahan(f: Record<string, string>) {
  return {
    jenis_materi: f.jenis_materi,
    status_verifikasi: f.status_verifikasi,
    bukti_telaah: f.bukti_telaah.split('\n').filter(line => line.trim()).map(line => {
      const divider = line.indexOf('|');
      return { url: (divider < 0 ? line : line.slice(0, divider)).trim(), catatan: divider < 0 ? '' : line.slice(divider + 1).trim() };
    }),
    ditelaah_pada: f.ditelaah_pada.trim() || undefined,
    duplicate_of: f.duplicate_of.trim() || undefined,
    id: f.id.trim(),
    judul: f.judul.trim(),
    judul_en: f.judul_en.trim(),
    situasi: f.situasi.trim(),
    situasi_en: f.situasi_en.trim(),
    tags: f.tags.split(",").map((t) => t.trim().toLowerCase()).filter(Boolean),
    arab: f.arab.trim(),
    transliterasi: f.transliterasi.trim(),
    transliterasi_en: f.transliterasi_en.trim(),
    arti: f.arti.trim(),
    arti_en: f.arti_en.trim(),
    konteks: f.konteks.trim(),
    konteks_en: f.konteks_en.trim(),
    sumber: {
      url: f.url.trim() || undefined,
      kitab: f.kitab.trim(),
      kitab_en: f.kitab_en.trim() || undefined,
      nomor: f.nomor.trim() || undefined,
      nomor_en: f.nomor_en.trim() || undefined,
      derajat: f.derajat.trim(),
      derajat_en: f.derajat_en.trim() || undefined,
      catatan: f.catatan_sumber.trim() || undefined,
      catatan_en: f.catatan_en_sumber.trim() || undefined,
    },
    status: f.status as "draf" | "disetujui",
    catatan_telaah: f.catatan_telaah.trim() || undefined,
    ditelaah_oleh: f.ditelaah_oleh.trim() || undefined,
    sumber_asal: f.sumber_asal.trim() || undefined,
    diambil_pada: f.diambil_pada.trim() || undefined,
  };
}

function Field({ id, title, children, wajib }: { id: string; title: string; children: React.ReactNode; wajib?: boolean }) {
  return (
    <div>
      <label htmlFor={id} className={labelCls}>
        {title} {wajib ? <span className="text-red-700">*</span> : <span className="font-normal text-muted">(opsional)</span>}
      </label>
      {children}
    </div>
  );
}

export default function CorpusManager() {
  const [daftar, setDaftar] = useState<DoaEntry[]>([]);
  const [origin, setOrigin] = useState<string | null>(null);
  const [memuat, setMemuat] = useState(true);
  const [tab, setTab] = useState<Tab>("draf");
  const [halaman, setHalaman] = useState(1);
  const [pencarian, setPencarian] = useState('');

  const [modalBuka, setModalBuka] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (modalBuka && dialog.current && !dialog.current.open) dialog.current.showModal();
  }, [modalBuka]);
  const [modeEdit, setModeEdit] = useState(false);
  const [form, setForm] = useState<Record<string, string>>(FORM_KOSONG);

  const [error, setError] = useState("");
  const [ok, setOk] = useState("");
  const [peringatan, setPeringatan] = useState("");
  const [menyimpan, setMenyimpan] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/admin/corpus', { signal: controller.signal })
      .then(async r => { if (!r.ok) throw new Error('Gagal memuat korpus'); return r.json(); })
      .then(d => { setDaftar(d.entries ?? []); setOrigin(d.origin ?? null); })
      .catch(e => { if (!controller.signal.aborted) setError(e.message); })
      .finally(() => { if (!controller.signal.aborted) setMemuat(false); });
    return () => controller.abort();
  }, []);

  const indeks = useMemo(() => daftar.map(entry => ({ entry, text: corpusSearchText(entry) })), [daftar]);
  const kataPencarian = useMemo(() => corpusSearchTerms(pencarian), [pencarian]);
  const sedangMencari = kataPencarian.length > 0;
  const hasil = useMemo(() => indeks.filter(item => matchesCorpusSearch(item.text, kataPencarian)).map(item => item.entry), [indeks, kataPencarian]);
  const tayang = hasil.filter((e) => e.status === "disetujui");
  const draf = hasil.filter((e) => e.status !== "disetujui");
  const totalTayang = daftar.filter(e => e.status === 'disetujui').length;
  const totalDraf = daftar.length - totalTayang;
  const tampil = tab === "tayang" ? tayang : draf;
  const totalHalaman = Math.max(1, Math.ceil(tampil.length / PER_HALAMAN));
  const halamanAktif = Math.min(halaman, totalHalaman);
  const tampilHalaman = tampil.slice((halamanAktif - 1) * PER_HALAMAN, halamanAktif * PER_HALAMAN);

  function gantiTab(t: Tab) {
    setTab(t);
    setHalaman(1);
  }

  function cariDoa(value: string) {
    setPencarian(value);
    setHalaman(1);
  }

  function terapkanRespons(data: {
    entries?: DoaEntry[];
    origin?: string;
    tersimpan_sementara?: boolean;
    peringatan?: string;
    error?: string;
  }) {
    if (data.entries) setDaftar(data.entries);
    if (data.origin) setOrigin(data.origin);
    if (data.tersimpan_sementara) {
      setPeringatan(data.peringatan ?? "Tersimpan sementara di server (akan hilang saat redeploy).");
    } else {
      setPeringatan("");
    }
  }

  function bukaTambah() {
    setModeEdit(false);
    setForm({ ...FORM_KOSONG });
    setError("");
    setModalBuka(true);
  }

  function bukaUbah(e: DoaEntry) {
    setModeEdit(true);
    setForm(entryKeForm(e));
    setError("");
    setModalBuka(true);
  }

  async function simpanForm(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setOk("");
    let perubahan: ReturnType<typeof formKePerubahan>;
    try { perubahan = formKePerubahan(form); }
    catch { setError('Periksa kembali bukti telaah.'); return; }
    if (!perubahan.id) {
      setError("ID wajib diisi (huruf kecil, angka, strip, mis. doa-tawaf-1).");
      return;
    }
    if (!perubahan.arab) {
      setError("Teks Arab wajib diisi.");
      return;
    }
    setMenyimpan(true);
    try {
      const url = "/api/admin/corpus";
      const res = await fetch(url, {
        method: modeEdit ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(modeEdit ? { id: perubahan.id, perubahan } : { entry: perubahan }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error ?? "Gagal menyimpan.");
        return;
      }
      terapkanRespons(data);
      setModalBuka(false);
      setOk(modeEdit ? "Entri diperbarui." : "Draf baru ditambahkan (belum tayang).");
    } catch {
      setError("Tidak dapat terhubung ke server.");
    } finally {
      setMenyimpan(false);
    }
  }

  async function setujui(e: DoaEntry) {
    setError("");
    setOk("");
    setMenyimpan(true);
    try {
      const res = await fetch("/api/admin/corpus", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: e.id, perubahan: { status: "disetujui" } }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error ?? "Gagal menyetujui.");
        return;
      }
      terapkanRespons(data);
      setOk(`"${e.judul || e.judul_en || e.id}" disetujui dan tayang.`);
    } catch {
      setError("Tidak dapat terhubung ke server.");
    } finally {
      setMenyimpan(false);
    }
  }

  async function hapus(e: DoaEntry) {
    if (!window.confirm(`Hapus entri "${e.judul || e.judul_en || e.id}"? Tindakan ini tidak bisa dibatalkan.`)) return;
    setError("");
    setOk("");
    try {
      const res = await fetch("/api/admin/corpus", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: e.id }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error ?? "Gagal menghapus.");
        return;
      }
      terapkanRespons(data);
      setOk("Entri dihapus.");
    } catch {
      setError("Tidak dapat terhubung ke server.");
    }
  }

  function salinJson() {
    const json = JSON.stringify({ doa: daftar }, null, 1);
    navigator.clipboard
      .writeText(json)
      .then(() => setOk("JSON korpus disalin ke clipboard â€” tempel ke data/corpus.json lalu push manual."))
      .catch(() => setError("Gagal menyalin ke clipboard."));
  }

  if (memuat) {
    return (
      <div className="mt-8 bg-surface rounded-2xl border border-line p-6 text-sm text-muted">
        Memuat korpus…
      </div>
    );
  }

  return (
    <section className="mt-8">
      <h2 className="text-xl font-bold text-heading">Korpus doa</h2>
      <p className="mt-1.5 text-sm text-muted leading-relaxed">
        Kelola entri korpus doa. Hanya entri berstatus <strong>disetujui</strong> yang disajikan
        ke publik; <strong>draf</strong> tidak pernah tayang sebelum disetujui dengan bukti telaah di sini.
        {origin && (
          <>
            {" "}Sumber data saat ini:{" "}
            <span className="font-semibold">
              {origin === "supabase"
                ? "Supabase (database internal)"
                : "seed bawaan repo (Supabase belum dikonfigurasi)"}
            </span>
            .
          </>
        )}
      </p>

      {origin === "seed" && (
        <div className="mt-4 rounded-2xl border border-amber-300 bg-amber-50 p-5 text-sm text-amber-900 leading-relaxed">
          <p className="font-bold">Mode baca-saja sementara</p>
          <p className="mt-1">
            Supabase belum dikonfigurasi, jadi korpus dibaca dari seed repo. Penambahan,
            pengubahan, dan persetujuan butuh Supabase â€” isi{" "}
            <code className="bg-amber-100 px-1.5 py-0.5 rounded">SUPABASE_URL</code>,{" "}
            <code className="bg-amber-100 px-1.5 py-0.5 rounded">SUPABASE_ANON_KEY</code>, dan{" "}
            <code className="bg-amber-100 px-1.5 py-0.5 rounded">SUPABASE_SERVICE_ROLE_KEY</code>{" "}
            di environment (lihat docs/korpus-workflow.md).
          </p>
        </div>
      )}

      {peringatan && (
        <div className="mt-4 rounded-2xl border border-amber-300 bg-amber-50 p-5 text-sm text-amber-900 leading-relaxed">
          <p className="font-bold">Penyimpanan sementara</p>
          <p className="mt-1">{peringatan}</p>
          <button
            type="button"
            onClick={salinJson}
            className="mt-3 px-4 py-2.5 rounded-xl border border-amber-700 text-amber-900 text-sm font-semibold hover:bg-amber-100 min-h-[44px] cursor-pointer"
          >
            Salin JSON korpus
          </button>
        </div>
      )}

      {(
        <>
          <div className="mt-5">
            <label htmlFor="corpus-search" className={labelCls}>Cari doa dalam korpus</label>
            <div className="flex flex-wrap items-center gap-2">
              <input
                id="corpus-search"
                type="search"
                dir="auto"
                value={pencarian}
                onChange={e => cariDoa(e.target.value)}
                placeholder="Potongan teks Arab atau kata dalam arti"
                aria-describedby="corpus-search-help"
                autoComplete="off"
                className="situation-input w-full rounded-xl border border-line bg-paper px-4 py-3 text-base min-h-11 min-w-0 flex-1 basis-60"
              />
              {pencarian && <button type="button" onClick={() => cariDoa('')} className="reader-button min-h-11">Hapus pencarian</button>}
            </div>
            <p id="corpus-search-help" className="mt-2 text-sm text-muted">
              Cari teks Arab dengan atau tanpa harakat, arti Indonesia atau Inggris, judul, atau ID. Semua kata yang diketik harus ditemukan pada entri yang sama.
            </p>
            <p role="status" aria-live="polite" aria-atomic="true" className="mt-2 text-sm text-heading">
              {sedangMencari ? `${hasil.length} hasil: ${draf.length} draf dan ${tayang.length} tayang.` : `${daftar.length} entri dalam korpus.`}
            </p>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {(["draf", "tayang"] as Tab[]).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => gantiTab(t)}
                aria-pressed={tab === t}
                className={`px-5 py-2.5 rounded-xl text-sm font-semibold min-h-[44px] cursor-pointer transition-colors ${
                  tab === t
                    ? "bg-brand text-white"
                    : "border border-line bg-surface text-heading hover:bg-paper"
                }`}
              >
                {t === "draf" ? `Draf perlu telaah (${sedangMencari ? `${draf.length}/${totalDraf}` : totalDraf})` : `Tayang (${sedangMencari ? `${tayang.length}/${totalTayang}` : totalTayang})`}
              </button>
            ))}
            <button
              type="button"
              onClick={bukaTambah}
              className="ml-auto px-5 py-2.5 rounded-xl border border-brand text-brand text-sm font-semibold hover:bg-brand hover:text-white transition-colors min-h-[44px] cursor-pointer"
            >
              + Tambah draf
            </button>
          </div>

          <div className="mt-4 space-y-3">
            {tampil.length === 0 && (
              <div className="text-sm text-muted bg-surface rounded-2xl border border-line p-5">
                <p>{sedangMencari ? `Tidak ada hasil pada tab ${tab === 'draf' ? 'Draf' : 'Tayang'}. Coba potongan teks yang lebih pendek atau kata lain.` : tab === "draf" ? "Tidak ada draf menunggu telaah." : "Belum ada entri yang tayang."}</p>
                {sedangMencari && (tab === 'draf' ? tayang.length : draf.length) > 0 && <button type="button" onClick={() => gantiTab(tab === 'draf' ? 'tayang' : 'draf')} className="reader-button mt-3 min-h-11">{tab === 'draf' ? `Lihat ${tayang.length} hasil di Tayang` : `Lihat ${draf.length} hasil di Draf`}</button>}
              </div>
            )}
            {tampilHalaman.map((e) => (
              <div key={e.id} className="bg-surface rounded-2xl border border-line p-4">
                <div className="flex items-start gap-3">
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-heading text-sm">
                      {e.judul || e.judul_en || <span className="text-muted italic">(belum ada judul)</span>}
                    </p>
                    {e.arab && (
                      <p dir="rtl" className="arab mt-2 text-right text-heading text-[17px] leading-[2.2] bg-paper rounded-xl border border-line px-3 py-2">
                        <ArabicText text={e.arab} />
                      </p>
                    )}
                    {sedangMencari && ([['Arti Indonesia', e.arti], ['English meaning', e.arti_en]] as const).map(([label, meaning]) =>
                      meaning && kataPencarian.some(term => normalizeCorpusSearch(meaning).includes(term)) ? (
                        <p key={label} className="mt-2 text-sm text-ink leading-relaxed break-words"><span className="font-semibold">{label}: </span>{meaning}</p>
                      ) : null
                    )}
                    <p className="text-xs text-muted mt-0.5">
                      <code className="bg-paper px-1 py-0.5 rounded">{e.id}</code>
                      {e.sumber?.kitab && <> · {e.sumber.kitab}{e.sumber.nomor ? ` no. ${e.sumber.nomor}` : ""}</>}
                      {e.sumber?.derajat && <> · {e.sumber.derajat}</>}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      <span
                        className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                          e.status === "disetujui"
                            ? "bg-brand/10 text-brand"
                            : "bg-amber-100 text-amber-900"
                        }`}
                      >
                        {e.status === "disetujui" ? "Disetujui · tayang" : "Draf · belum tayang"}
                      </span>
                      {e.butuh_terjemahan_id && (
                        <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-sky-100 text-sky-900">
                          Butuh terjemahan ID
                        </span>
                      )}
                    </div>
                    {e.sumber_asal && (
                      <p className="mt-1.5 text-xs">
                        <a
                          href={e.sumber_asal}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-brand underline break-all"
                        >
                          Sumber asal â†—
                        </a>
                        {e.diambil_pada && <span className="text-muted"> · diambil {e.diambil_pada}</span>}
                      </p>
                    )}
                    {e.catatan_telaah && (
                      <p className="mt-1.5 text-xs text-muted italic leading-relaxed">
                        Telaah: {e.catatan_telaah}
                        {e.ditelaah_oleh && <> â€” {e.ditelaah_oleh}</>}
                      </p>
                    )}
                  </div>
                  <div className="flex flex-col gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => bukaUbah(e)}
                      className="text-sm font-medium text-brand hover:text-heading px-3 py-2 cursor-pointer"
                    >
                      Ubah
                    </button>
                    {e.status !== "disetujui" && (
                      <button
                        type="button"
                        onClick={() => setujui(e)}
                        disabled={menyimpan}
                        className="text-sm font-semibold text-white bg-brand hover:bg-heading px-3 py-2 rounded-xl disabled:opacity-50 cursor-pointer"
                      >
                        Setujui &amp; tayangkan
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => hapus(e)}
                      className="text-sm font-medium text-red-700 hover:text-red-900 px-3 py-2 cursor-pointer"
                    >
                      Hapus
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {totalHalaman > 1 && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-muted">
                Menampilkan {(halamanAktif - 1) * PER_HALAMAN + 1}â€“
                {Math.min(halamanAktif * PER_HALAMAN, tampil.length)} dari {tampil.length} entri
              </p>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setHalaman((h) => Math.max(1, h - 1))}
                  disabled={halamanAktif <= 1}
                  className="px-3.5 py-2 rounded-xl border border-line bg-surface text-sm font-semibold text-heading hover:bg-paper disabled:opacity-40 disabled:cursor-default min-h-[40px] cursor-pointer"
                >
                  ‹ Sebelumnya
                </button>
                {Array.from({ length: totalHalaman }, (_, i) => i + 1)
                  .filter((p) => p === 1 || p === totalHalaman || Math.abs(p - halamanAktif) <= 2)
                  .reduce<(number | "…")[]>((acc, p) => {
                    const prev = acc[acc.length - 1];
                    if (typeof prev === "number" && p - prev > 1) acc.push("…");
                    acc.push(p);
                    return acc;
                  }, [])
                  .map((p, i) =>
                    p === "…" ? (
                      <span key={`e${i}`} className="px-1 text-sm text-muted">…</span>
                    ) : (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setHalaman(p)}
                        aria-current={p === halamanAktif ? "page" : undefined}
                        className={`w-10 h-10 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                          p === halamanAktif
                            ? "bg-brand text-white"
                            : "border border-line bg-surface text-heading hover:bg-paper"
                        }`}
                      >
                        {p}
                      </button>
                    )
                  )}
                <button
                  type="button"
                  onClick={() => setHalaman((h) => Math.min(totalHalaman, h + 1))}
                  disabled={halamanAktif >= totalHalaman}
                  className="px-3.5 py-2 rounded-xl border border-line bg-surface text-sm font-semibold text-heading hover:bg-paper disabled:opacity-40 disabled:cursor-default min-h-[40px] cursor-pointer"
                >
                  Berikutnya ›
                </button>
              </div>
            </div>
          )}

          {error && <p className="mt-3 text-sm text-red-700">{error}</p>}
          {ok && <p className="mt-3 text-sm text-brand font-medium">{ok}</p>}
        </>
      )}

      {modalBuka && (
        <dialog ref={dialog} onCancel={() => setModalBuka(false)} aria-labelledby="corpus-dialog-title" className="fixed inset-0 m-auto max-h-[calc(100dvh-3rem)] w-[calc(100%-2rem)] max-w-2xl overflow-y-auto rounded-2xl border border-line p-0 backdrop:bg-black/40">
          <form
            onSubmit={simpanForm}
            className="w-full bg-surface p-6 space-y-4"
          >
            <h2 id="corpus-dialog-title" className="text-lg font-bold text-heading">
              {modeEdit ? "Ubah entri korpus" : "Tambah draf baru"}
            </h2>
            {!modeEdit && (
              <p className="text-sm text-muted leading-relaxed">
                Entri baru selalu tersimpan sebagai <strong>draf</strong> dan tidak tayang
                sebelum bukti telaah dicatat.
              </p>
            )}

            <Field id="cm-id" title="ID" wajib>
              <input
                id="cm-id"
                value={form.id}
                onChange={(e) => setForm({ ...form, id: e.target.value })}
                disabled={modeEdit}
                placeholder="doa-tawaf-1"
                autoComplete="off"
                className={inputCls + (modeEdit ? " opacity-60" : "")}
              />
            </Field>

            <div className="grid sm:grid-cols-2 gap-4">
              <Field id="cm-judul" title="Judul (Indonesia)" wajib>
                <input id="cm-judul" value={form.judul} onChange={(e) => setForm({ ...form, judul: e.target.value })} autoComplete="off" className={inputCls} />
              </Field>
              <Field id="cm-judul-en" title="Judul (Inggris)">
                <input id="cm-judul-en" value={form.judul_en} onChange={(e) => setForm({ ...form, judul_en: e.target.value })} autoComplete="off" className={inputCls} />
              </Field>
            </div>

            <Field id="cm-arab" title="Teks Arab" wajib>
              <textarea
                id="cm-arab"
                value={form.arab}
                onChange={(e) => setForm({ ...form, arab: e.target.value })}
                dir="rtl"
                lang="ar"
                className={areaCls}
              />
            </Field>

            <div className="grid sm:grid-cols-2 gap-4">
              <Field id="cm-transliterasi" title="Transliterasi (Indonesia)" wajib>
                <input id="cm-transliterasi" value={form.transliterasi} onChange={(e) => setForm({ ...form, transliterasi: e.target.value })} autoComplete="off" className={inputCls} />
              </Field>
              <Field id="cm-transliterasi-en" title="Transliterasi (Inggris)">
                <input id="cm-transliterasi-en" value={form.transliterasi_en} onChange={(e) => setForm({ ...form, transliterasi_en: e.target.value })} autoComplete="off" className={inputCls} />
              </Field>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <Field id="cm-arti" title="Arti (Indonesia)" wajib>
                <textarea id="cm-arti" value={form.arti} onChange={(e) => setForm({ ...form, arti: e.target.value })} className={areaCls} />
              </Field>
              <Field id="cm-arti-en" title="Arti (Inggris)">
                <textarea id="cm-arti-en" value={form.arti_en} onChange={(e) => setForm({ ...form, arti_en: e.target.value })} className={areaCls} />
              </Field>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <Field id="cm-konteks" title="Konteks (Indonesia)" wajib>
                <textarea id="cm-konteks" value={form.konteks} onChange={(e) => setForm({ ...form, konteks: e.target.value })} className={areaCls} />
              </Field>
              <Field id="cm-konteks-en" title="Konteks (Inggris)">
                <textarea id="cm-konteks-en" value={form.konteks_en} onChange={(e) => setForm({ ...form, konteks_en: e.target.value })} className={areaCls} />
              </Field>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <Field id="cm-situasi" title="Situasi (Indonesia)">
                <input id="cm-situasi" value={form.situasi} onChange={(e) => setForm({ ...form, situasi: e.target.value })} autoComplete="off" className={inputCls} />
              </Field>
              <Field id="cm-situasi-en" title="Situasi (Inggris)">
                <input id="cm-situasi-en" value={form.situasi_en} onChange={(e) => setForm({ ...form, situasi_en: e.target.value })} autoComplete="off" className={inputCls} />
              </Field>
            </div>

            <Field id="cm-tags" title="Tag (pisahkan koma)">
              <input id="cm-tags" value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} placeholder="tawaf, umrah, haji" autoComplete="off" className={inputCls} />
            </Field>

            <div className="rounded-xl border border-line p-4 space-y-4">
              <p className="text-sm font-bold text-heading">Sumber hadits</p>
              <div className="grid sm:grid-cols-2 gap-4">
                <Field id="cm-kitab" title="Kitab (Indonesia)">
                  <input id="cm-kitab" value={form.kitab} onChange={(e) => setForm({ ...form, kitab: e.target.value })} autoComplete="off" className={inputCls} />
                </Field>
                <Field id="cm-kitab-en" title="Kitab (Inggris)">
                  <input id="cm-kitab-en" value={form.kitab_en} onChange={(e) => setForm({ ...form, kitab_en: e.target.value })} autoComplete="off" className={inputCls} />
                </Field>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <Field id="cm-nomor" title="Nomor (Indonesia)">
                  <input id="cm-nomor" value={form.nomor} onChange={(e) => setForm({ ...form, nomor: e.target.value })} autoComplete="off" className={inputCls} />
                </Field>
                <Field id="cm-nomor-en" title="Nomor (Inggris)">
                  <input id="cm-nomor-en" value={form.nomor_en} onChange={(e) => setForm({ ...form, nomor_en: e.target.value })} autoComplete="off" className={inputCls} />
                </Field>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <Field id="cm-derajat" title="Derajat (Indonesia)">
                  <input id="cm-derajat" value={form.derajat} onChange={(e) => setForm({ ...form, derajat: e.target.value })} placeholder="Shahih / Hasan / (perlu telaah)" autoComplete="off" className={inputCls} />
                </Field>
                <Field id="cm-derajat-en" title="Derajat (Inggris)">
                  <input id="cm-derajat-en" value={form.derajat_en} onChange={(e) => setForm({ ...form, derajat_en: e.target.value })} placeholder="Sahih / Hasan / (needs review)" autoComplete="off" className={inputCls} />
                </Field>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <Field id="cm-catatan-sumber" title="Catatan sumber">
                  <input id="cm-catatan-sumber" value={form.catatan_sumber} onChange={(e) => setForm({ ...form, catatan_sumber: e.target.value })} autoComplete="off" className={inputCls} />
                </Field>
                <Field id="cm-catatan-en-sumber" title="Catatan sumber (Inggris)">
                  <input id="cm-catatan-en-sumber" value={form.catatan_en_sumber} onChange={(e) => setForm({ ...form, catatan_en_sumber: e.target.value })} autoComplete="off" className={inputCls} />
                </Field>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <Field id="cm-status" title="Status" wajib>
                <select id="cm-status" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className={inputCls}>
                  <option value="draf">draf — belum tayang</option>
                  <option value="disetujui">disetujui — tayang ke publik</option>
                </select>
              </Field>
              <Field id="cm-ditelaah-oleh" title="Ditelaah oleh">
                <input id="cm-ditelaah-oleh" value={form.ditelaah_oleh} onChange={(e) => setForm({ ...form, ditelaah_oleh: e.target.value })} autoComplete="off" className={inputCls} />
              </Field>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <Field id="cm-jenis" title="Jenis materi" wajib><select id="cm-jenis" className={inputCls} value={form.jenis_materi} onChange={e => setForm({ ...form, jenis_materi: e.target.value })}><option value="doa">Doa</option><option value="dzikir">Dzikir</option><option value="ayat_renungan">Ayat tadabur / tilawah</option></select><p className="text-xs text-muted mt-2">{form.jenis_materi === 'ayat_renungan' ? 'Materi ini terbit di ruang Tadabur & Tilawah, bukan pada pencarian doa atau jadwal dzikir.' : 'Materi doa dan dzikir dapat dipakai pada pencarian doa setelah disetujui.'}</p></Field>
              <Field id="cm-verifikasi" title="Hasil telaah" wajib><select id="cm-verifikasi" className={inputCls} value={form.status_verifikasi} onChange={e => setForm({ ...form, status_verifikasi: e.target.value })}><option value="belum">Belum ditelaah</option><option value="terverifikasi">Terverifikasi</option><option value="ditahan">Ditahan</option></select></Field>
              <Field id="cm-url" title="Tautan rujukan" wajib><input id="cm-url" type="url" className={inputCls} value={form.url} onChange={e => setForm({ ...form, url: e.target.value })}/></Field>
              <Field id="cm-tanggal-telaah" title="Tanggal telaah (ISO)" wajib><input id="cm-tanggal-telaah" className={inputCls} value={form.ditelaah_pada} onChange={e => setForm({ ...form, ditelaah_pada: e.target.value })} placeholder="2026-10-13T00:00:00Z"/></Field>
            </div>
            <Field id="cm-bukti" title="Bukti telaah: tautan | catatan (satu per baris)" wajib><textarea id="cm-bukti" className={areaCls} value={form.bukti_telaah} onChange={e => setForm({ ...form, bukti_telaah: e.target.value })} placeholder="https://sunnah.com/bukhari:6306 | Lafaz dan konteks sudah diperiksa"/></Field>
            <Field id="cm-alias" title="ID entri kanonik jika duplikat"><input id="cm-alias" className={inputCls} value={form.duplicate_of} onChange={e => setForm({ ...form, duplicate_of: e.target.value })}/></Field>
            <Field id="cm-catatan-telaah" title="Catatan telaah">
              <textarea
                id="cm-catatan-telaah"
                value={form.catatan_telaah}
                onChange={(e) => setForm({ ...form, catatan_telaah: e.target.value })}
                placeholder="Hasil verifikasi matan, nomor hadits, derajat…"
                className={areaCls}
              />
            </Field>

            <div className="grid sm:grid-cols-2 gap-4">
              <Field id="cm-sumber-asal" title="URL sumber asal (provenance)">
                <input id="cm-sumber-asal" value={form.sumber_asal} onChange={(e) => setForm({ ...form, sumber_asal: e.target.value })} inputMode="url" autoComplete="off" className={inputCls} />
              </Field>
              <Field id="cm-diambil-pada" title="Diambil pada">
                <input id="cm-diambil-pada" type="date" value={form.diambil_pada} onChange={(e) => setForm({ ...form, diambil_pada: e.target.value })} className={inputCls} />
              </Field>
            </div>

            {error && <p className="text-sm text-red-700">{error}</p>}

            <div className="flex gap-3 pt-1">
              <button
                type="submit"
                disabled={menyimpan}
                className="flex-1 px-5 py-3.5 rounded-xl bg-brand text-white font-semibold hover:bg-heading transition-colors disabled:opacity-50 min-h-[48px] cursor-pointer"
              >
                {menyimpan ? "Menyimpan…" : modeEdit ? "Simpan perubahan" : "Simpan sebagai draf"}
              </button>
              <button
                type="button"
                onClick={() => setModalBuka(false)}
                className="px-5 py-3.5 rounded-xl border border-line text-heading font-semibold hover:bg-paper min-h-[48px] cursor-pointer"
              >
                Batal
              </button>
            </div>
          </form>
        </dialog>
      )}
    </section>
  );
}

