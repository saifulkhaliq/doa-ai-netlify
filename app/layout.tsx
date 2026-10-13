import type { Metadata } from "next";
import { Amiri } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { LocaleProvider } from "@/components/LocaleContext";

const amiri = Amiri({
  subsets: ["arabic", "latin"],
  weight: ["400", "700"],
  style: ["normal", "italic"],
  display: "swap",
  variable: "--font-amiri",
});

export const metadata: Metadata = {
  title: "DOA-AI — Teman Doa Harianmu",
  description:
    "Ceritakan situasimu dengan kata-katamu sendiri. DOA-AI mencarikan doa dan dzikir yang bersumber jelas dari korpus terverifikasi. AI tidak mengarang doa.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={amiri.variable}>
      <body className="min-h-screen flex flex-col">
        <LocaleProvider>
          <Header />
          <main className="flex-1 w-full max-w-3xl mx-auto px-4 sm:px-6 pb-16">{children}</main>
          <Footer />
        </LocaleProvider>
      </body>
    </html>
  );
}
