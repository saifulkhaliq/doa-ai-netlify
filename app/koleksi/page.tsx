"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import DoaCard, { type PublicDoa } from "@/components/DoaCard";

const KOLEKSI_KEY = "doa-ai-koleksi";

export default function Koleksi() {
  const [daftar, setDaftar] = useState<PublicDoa[]>([]);
  const [siap, setSiap] = useState(false);

  useEffect(() => {
    try {
      setDaftar(JSON.parse(localStorage.getItem(KOLEKSI_KEY) ?? "[]"));
    } catch {
      setDaftar([]);
    }
    setSiap(true);
  }, []);

  function hapus(id: string) {
    const sisa = daftar.filter((d) => d.id !== id);
    setDaftar(sisa);
    localStorage.setItem(KOLEKSI_KEY, JSON.stringify(sisa));
  }

  if (!siap) return null;

  return (
    <div className="pt-10 sm:pt-14">
      <h1 className="text-2xl sm:text-3xl font-bold text-emerald-ink">Koleksi doamu</h1>
      <p className="mt-2 text-muted-ink text-sm leading-relaxed">
        Doa yang kamu simpan tersimpan di perangkat ini saja, tanpa akun dan tanpa dikirim
        ke mana pun.
      </p>

      {daftar.length === 0 ? (
        <div className="mt-8 bg-white rounded-2xl border border-sand p-10 text-center">
          <p className="font-semibold text-emerald-ink">Koleksimu masih kosong</p>
          <p className="mt-2 text-sm text-muted-ink">
            Cari doa dari beranda, lalu simpan yang kamu butuhkan.
          </p>
          <Link
            href="/"
            className="inline-block mt-5 px-5 py-3 rounded-xl bg-emerald-deep text-white text-sm font-semibold hover:bg-emerald-ink transition-colors min-h-[44px]"
          >
            Cari doa
          </Link>
        </div>
      ) : (
        <div className="mt-8 space-y-6">
          {daftar.map((doa) => (
            <div key={doa.id} className="relative">
              <DoaCard doa={doa} />
              <button
                type="button"
                onClick={() => hapus(doa.id)}
                className="mt-3 text-sm font-medium text-red-700 hover:text-red-900 px-1 py-2 cursor-pointer"
                aria-label={`Hapus ${doa.judul} dari koleksi`}
              >
                Hapus dari koleksi
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
