import type { Metadata } from "next";
import DzikirClient from "@/components/DzikirClient";

export const metadata: Metadata = {
  title: "Dzikir Pagi & Petang",
  description:
    "Kumpulan dzikir pagi dan petang dari kitab Hisn al-Muslim: teks Arab, transliterasi, arti, dan dalilnya.",
  alternates: { canonical: "/dzikir" },
  robots: { index: true, follow: true },
};

export default function Dzikir() {
  return <DzikirClient />;
}
