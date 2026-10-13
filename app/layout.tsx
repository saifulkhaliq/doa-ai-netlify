import type { Metadata } from "next";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: "DOA-AI — Teman Doa Harianmu",
  description:
    "Ceritakan situasimu dengan kata-katamu sendiri. DOA-AI mencarikan doa dan dzikir yang bersumber jelas dari korpus terverifikasi. AI tidak mengarang doa.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 w-full max-w-3xl mx-auto px-4 sm:px-6 pb-16">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
