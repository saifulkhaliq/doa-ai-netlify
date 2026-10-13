import type { Metadata } from "next";
import TentangClient from "@/components/TentangClient";

export const metadata: Metadata = {
  title: "Tentang DOA-AI",
  description:
    "DOA-AI adalah pendamping doa dan dzikir harian: AI tidak mengarang doa, hanya mencarikan dari korpus terverifikasi manusia berstandar Ahlussunnah wal Jamaah.",
  alternates: { canonical: "/tentang" },
  openGraph: {
    title: "Tentang DOA-AI",
    description:
      "Prinsip kami: AI tidak mengarang doa. Korpus terverifikasi manusia berstandar Ahlussunnah wal Jamaah.",
    url: "/tentang",
  },
};

export default function Tentang() {
  return <TentangClient />;
}
