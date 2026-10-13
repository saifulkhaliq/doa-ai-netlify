import type { Metadata } from "next";
import HomeClient from "@/components/HomeClient";

export const metadata: Metadata = {
  title: "DOA-AI — Teman Doa Harianmu",
  description:
    "Ceritakan situasimu dengan kata-katamu sendiri. DOA-AI mencarikan doa dan dzikir yang bersumber jelas dari korpus terverifikasi manusia. AI tidak mengarang doa.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "DOA-AI — Teman Doa Harianmu",
    description:
      "Ceritakan situasimu, temukan doa yang bersumber. AI tidak mengarang doa.",
    url: "/",
  },
};

export default function Home() {
  return <HomeClient />;
}
