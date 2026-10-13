"use client";

import { useState } from "react";
import DoaCard, { type PublicDoa } from "@/components/DoaCard";

const CONTOH = ["Lagi cemas soal pekerjaan", "Mau keluar rumah", "Mau belajar untuk ujian", "Sedang sakit"];

type Status = "idle" | "loading" | "hasil" | "tidak_cocok" | "error";

const KOLEKSI_KEY = "doa-ai-koleksi";

function loadKoleksi(): PublicDoa[] {
  try {
    return JSON.parse(localStorage.getItem(KOLEKSI_KEY) ?? "[]");
  } catch {
    return [];
  }
}

export default function Home() {
  const [situasi, setSituasi] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [hasil, setHasil] = useState<PublicDoa[]>([]);
  const [pesan, setPesan] = useState("");
  const [peringatan, setPeringatan] = useState("");
  const [tersimpan, setTersimpan] = useState<Set<string>>(new Set());

  async function carikan(teks?: string) {
    const query = (teks ?? situasi).trim();
    if (query.length < 3) return;
    setSituasi(query);
    setStatus("loading");
    setPeringatan("");
    try {
      const res = await fetch("/api/doa", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ situasi: query }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus("error");
        setPesan(data?.error ?? "Terjadi kesalahan. Coba lagi.");
        return;
      }
      if (data.tidak_cocok) {
        setStatus("tidak_cocok");
        setPesan(data.pesan ?? "Belum ada doa yang cocok.");
        return;
      }
      const daftar: PublicDoa[] = data.hasil ?? [];
      setHasil(daftar);
      if (data.peringatan) setPeringatan(data.peringatan);
      const koleksi = loadKoleksi();
      setTersimpan(new Set(koleksi.map((d) => d.id)));
      setStatus("hasil");
    } catch {
      setStatus("error");
      setPesan("Tidak dapat terhubung ke layanan. Periksa koneksimu lalu coba lagi.");
    }
  }

  function simpan(doa: PublicDoa) {
    const koleksi = loadKoleksi();
    if (!koleksi.some((d) => d.id === doa.id)) {
      koleksi.push(doa);
      localStorage.setItem(KOLEKSI_KEY, JSON.stringify(koleksi));
      setTersimpan(new Set([...tersimpan, doa.id]));
    }
  }

  return (
    <div className="pt-10 sm:pt-14">
      {/* Hero */}
      <section className="text-center">
        <p className="inline-flex items-center rounded-full bg-gold-soft text-emerald-ink text-xs font-semibold px-4 py-1.5">
          AI tidak mengarang doa
        </p>
        <h1 className="mt-4 text-3xl sm:text-4xl font-bold tracking-tight text-emerald-ink">
          Ceritakan situasimu,
          <br />
          temukan doa yang bersumber.
        </h1>
        <p className="mt-4 text-muted-ink leading-relaxed max-w-xl mx-auto">
          Tulis dengan kata-katamu sendiri. DOA-AI mencarikan doa dan dzikir yang sesuai dari
          korpus terverifikasi, lengkap dengan teks Arab, arti, dan sumbernya.
        </p>
      </section>

      {/* Input */}
      <section className="mt-8 bg-white rounded-2xl border border-sand shadow-sm p-5 sm:p-6">
        <label htmlFor="situasi" className="block text-sm font-semibold text-emerald-ink mb-2">
          Kamu sedang dalam situasi apa?
        </label>
        <textarea
          id="situasi"
          rows={3}
          value={situasi}
          onChange={(e) => setSituasi(e.target.value)}
          placeholder="Contoh: lagi cemas soal pekerjaan besok…"
          className="w-full rounded-xl border border-sand bg-ivory px-4 py-3 text-[15px] leading-relaxed placeholder:text-muted-ink/60 focus:outline-none focus:ring-2 focus:ring-emerald-deep focus:border-emerald-deep resize-y"
        />
        <div className="mt-3 flex flex-wrap gap-2">
          {CONTOH.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => carikan(c)}
              className="text-sm px-3.5 py-2 rounded-full bg-ivory border border-sand text-emerald-ink font-medium hover:bg-sand transition-colors min-h-[40px] cursor-pointer"
            >
              {c}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => carikan()}
          disabled={status === "loading" || situasi.trim().length < 3}
          className="mt-4 w-full px-5 py-3.5 rounded-xl bg-emerald-deep text-white font-semibold hover:bg-emerald-ink transition-colors disabled:opacity-50 disabled:cursor-not-allowed min-h-[48px] cursor-pointer"
        >
          {status === "loading" ? "Mencarikan doa…" : "Carikan doa"}
        </button>
      </section>

      {/* Hasil */}
      <section className="mt-8 space-y-6" aria-live="polite">
        {status === "loading" && (
          <div className="bg-white rounded-2xl border border-sand p-8 text-center text-muted-ink">
            <p className="animate-pulse">Mencarikan doa yang sesuai dari korpus terverifikasi…</p>
          </div>
        )}

        {peringatan && (
          <div className="rounded-xl bg-gold-soft border border-gold/40 px-4 py-3 text-sm text-emerald-ink">
            {peringatan}
          </div>
        )}

        {status === "hasil" &&
          hasil.map((doa) => (
            <DoaCard
              key={doa.id}
              doa={doa}
              onSave={() => simpan(doa)}
              saved={tersimpan.has(doa.id)}
            />
          ))}

        {status === "tidak_cocok" && (
          <div className="bg-white rounded-2xl border border-sand p-8 text-center">
            <p className="font-semibold text-emerald-ink">Belum ada doa yang cocok</p>
            <p className="mt-2 text-sm text-muted-ink leading-relaxed max-w-md mx-auto">{pesan}</p>
            <p className="mt-3 text-xs text-muted-ink">
              DOA-AI tidak mengarang doa baru. Korpus kami terus ditambah oleh tim penelaah.
            </p>
          </div>
        )}

        {status === "error" && (
          <div className="bg-white rounded-2xl border border-red-200 p-8 text-center">
            <p className="font-semibold text-red-700">Terjadi kendala</p>
            <p className="mt-2 text-sm text-muted-ink">{pesan}</p>
          </div>
        )}
      </section>

      {/* Cara kerja ringkas — penjelasan untuk pengguna, tanpa detail internal */}
      <section className="mt-14">
        <h2 className="text-xl font-bold text-emerald-ink text-center">Cara kerja DOA-AI</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {[
            {
              n: "1",
              judul: "Kamu bercerita",
              isi: "Tulis situasimu dengan bahasa sehari-hari, seperti bercerita ke teman.",
            },
            {
              n: "2",
              judul: "Kami mencarikan",
              isi: "DOA-AI memilih doa yang paling sesuai dari korpus yang sudah diverifikasi manusia.",
            },
            {
              n: "3",
              judul: "Kamu meninjau",
              isi: "Periksa teks, arti, dan sumbernya sebelum disimpan atau diamalkan.",
            },
          ].map((s) => (
            <div key={s.n} className="bg-white rounded-2xl border border-sand p-5">
              <p className="w-8 h-8 rounded-full bg-emerald-deep text-white font-bold flex items-center justify-center text-sm">
                {s.n}
              </p>
              <p className="mt-3 font-semibold text-emerald-ink">{s.judul}</p>
              <p className="mt-1.5 text-sm text-muted-ink leading-relaxed">{s.isi}</p>
            </div>
          ))}
        </div>
        <p className="mt-6 text-center text-sm text-muted-ink max-w-xl mx-auto leading-relaxed">
          Teks Arab dan rujukan hadits selalu diambil apa adanya dari korpus terverifikasi.
          AI hanya membantu memilih dan menjelaskan, bukan menyusun redaksi doa.
        </p>
      </section>
    </div>
  );
}
