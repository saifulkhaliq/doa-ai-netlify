import type { Metadata } from "next";
import KoleksiClient from "@/components/KoleksiClient";

export const metadata: Metadata = {
  title: "Koleksi Doa",
  description:
    "Koleksi doa yang kamu simpan dari DOA-AI. Tersimpan hanya di perangkatmu, tanpa akun.",
  alternates: { canonical: "/koleksi" },
  robots: { index: true, follow: true },
};

export default function Koleksi() {
  return <KoleksiClient />;
}
