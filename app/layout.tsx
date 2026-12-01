import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { HomeSearchProvider } from "@/components/HomeSearchContext";
import { LocaleProvider } from "@/components/LocaleContext";
import Document from "@/components/Document";

const hafs = localFont({
  src: './fonts/kfgqpc-hafs-v018.ttf',
  weight: '400', style: 'normal', display: 'swap', preload: false,
  variable: '--font-hafs', adjustFontFallback: false,
  // Hafs 0.18 uses placeholders for general punctuation and U+06DF/U+06E0.
  // CSS font fallback renders punctuation while corpus strings stay untouched.
  declarations: [{ prop: 'unicode-range', value: 'U+0600-060B, U+060D-061A, U+061C-061E, U+0620-06DE, U+06E1-08FF, U+FB50-FDFF, U+FE70-FEFF' }],
});
const quranFallback = localFont({
  src: './fonts/amiri-quran-fallback.ttf',
  weight: '400', style: 'normal', display: 'swap', preload: false,
  variable: '--font-quran-fallback', adjustFontFallback: false,
});
const body = localFont({
  src: './fonts/plus-jakarta-sans.ttf',
  weight: '200 800', style: 'normal', display: 'swap',
  variable: '--font-body',
});

const SITE_URL = "https://doa.ai.id";
const DESCRIPTION_ID =
  "Ceritakan situasimu dengan kata-katamu sendiri. DOA-AI mencarikan doa dan dzikir yang bersumber jelas dari korpus yang ditelaah dengan rujukan sumber. AI tidak mengarang doa.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "DOA-AI — Teman Doa Harianmu",
    template: "%s · DOA-AI",
  },
  description: DESCRIPTION_ID,
  keywords: [
    "doa",
    "dzikir",
    "doa harian",
    "kumpulan doa",
    "doa sehari-hari",
    "du'a",
    "dhikr",
    "daily dua",
    "islam",
    "ahlussunnah",
  ],
  authors: [{ name: "DOA-AI" }],
  creator: "DOA-AI",
  // `robots` sengaja tidak diisi: halaman yang tidak layak indeks menetapkan
  // noindex sendiri, sehingga tidak ada dua tag robots yang saling bertentangan.
  other: { google: 'notranslate', googlebot: 'notranslate' },
  openGraph: {
    type: "website",
    locale: "id_ID",
    alternateLocale: ["en_US"],
    url: "/",
    siteName: "DOA-AI",
    title: "DOA-AI — Teman Doa Harianmu",
    description: DESCRIPTION_ID,
  },
  twitter: {
    card: "summary",
    title: "DOA-AI — Teman Doa Harianmu",
    description: DESCRIPTION_ID,
  },
};

const JSON_LD = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "DOA-AI",
  url: SITE_URL,
  description: DESCRIPTION_ID,
  inLanguage: ["id", "en"],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <Document className={`${hafs.variable} ${quranFallback.variable} ${body.variable}`}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
        />
      </head>
      <body className="min-h-screen flex flex-col">
        <a href="#main-content" className="skip-link">Lewati ke isi / Skip to content</a>
        <LocaleProvider>
          <HomeSearchProvider>
            <Header />
            <main id="main-content" className="flex-1 w-full max-w-3xl mx-auto px-4 sm:px-6 pb-16">{children}</main>
            <Footer />
          </HomeSearchProvider>
        </LocaleProvider>
      </body>
    </Document>
  );
}

