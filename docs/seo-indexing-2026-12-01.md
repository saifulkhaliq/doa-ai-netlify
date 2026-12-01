# Perbaikan crawl dan pengindeksan (2026-12-01)

## Gejala dari Google Search Console

| Status | Jumlah | Catatan |
| --- | --- | --- |
| Terindeks | 1 | hanya beranda |
| `Discovered – currently not indexed` | 780 | ditemukan lewat peta situs, belum pernah dirayapi |
| `Duplicate, Google chose different canonical than user` | 1 | `https://doa.ai.id/en` |
| `Crawled – currently not indexed` | 1 | `http://doa.ai.id/` |

Angka 780 vs 1 berarti masalahnya bukan satu halaman, melainkan kapasitas
perayapan dan sinyal kualitas di seluruh situs.

## Diagnosis (diukur, bukan dugaan)

1. **Semua halaman HTML tidak bisa di-cache.** Respons beranda, direktori dan
   halaman doa membawa `Cache-Control: private, no-cache, no-store,
   max-age=0, must-revalidate`.
2. **TTFB lambat dan bervariasi.** Diukur dari luar: beranda 1,6 dtk, direktori
   1,2–3,3 dtk, halaman doa 2,7–3,8 dtk, `/en` 4,0 dtk. Setiap permintaan
   Googlebot adalah render penuh baru.
3. **Penyebabnya data tidak di-cache.** `sbFetch()` memakai `cache: "no-store"`,
   `HomeQuote` memakai `connection()` + RPC acak, `PrayerPage` dan direktori
   membaca `searchParams`, dan `app/sitemap.ts` memakai `connection()`. Semua itu
   memaksa route menjadi dinamis.
4. **Isi tipis / bergantung JavaScript.** Halaman doa hanya ~600 karakter teks
   unik. Halaman dzikir hanya 895 karakter karena bacaan diambil lewat `fetch`
   di browser. Halaman doa tidak punya jejak navigasi maupun tautan ke doa lain.
5. **Dua meta robots pada URL tak dikenal.** `index, follow` dari root layout
   bertumpuk dengan `noindex` yang disuntikkan Next untuk 404 (status 200).

## Perubahan

- **Cache korpus.** `getCorpusTayang`, `getPrayerTayang`, `getDzikirTayang`,
  `getReadingSummaries` dan `getDirectorySummaries` memakai `use cache` +
  `cacheLife({ stale: 60, revalidate: 300, expire: 3600 })` dan tag `korpus`
  (`lib/korpus-store.ts`). Pembacaan publik tidak lagi `no-store`; jalur admin
  tetap `no-store`.
- **Halaman diprerender.** `generateStaticParams` untuk `/doa/[id]`,
  `/en/prayers/[id]`, `/tadabur/[id]`, `/en/readings/[id]` (slug kanonis ikut).
  Hasil build: 827 halaman, mayoritas `○ (Static)`.
- **Kerangka baca dipisah dari URL.** `components/PrayerReader.tsx` dan
  `components/PrayerDirectory.tsx` membaca `asal`/`source`/`kategori` di browser
  di dalam `<Suspense>`; fallback-nya adalah markup lengkap, sehingga HTML yang
  di-cache berisi seluruh isi doa dan seluruh tautan direktori.
- **`ensureStatic = 'navigation'`** pada rute doa dan bacaan: URL di luar daftar
  prerender menunggu render lengkap, sehingga pengalihan slug lama benar-benar
  `308` dan URL tak dikenal benar-benar `404` (sebelumnya 200 + halaman galat).
- **Peta situs statis** tanpa `connection()`, memakai `lastModified` dari
  `ditelaah_pada` untuk 694 URL doa.
- **Konten baru.** Beranda punya bagian kategori + FAQ + `FAQPage` JSON-LD
  (`components/HomeExplore.tsx`), berbeda isi antara ID dan EN. Halaman doa
  mendapat jejak navigasi enam tingkat, 6 tautan doa sekategori
  (`components/RelatedPrayers.tsx`) dan `BreadcrumbList` + `Article` JSON-LD
  (`lib/prayer-seo.ts`).
- **Dzikir dirender server.** `app/dzikir` dan `app/en/dhikr` mengirim bacaan
  pagi dan petang sebagai props (`lib/dzikir-items.ts`); teks tidak lagi
  menunggu `fetch` di browser.
- **Satu meta robots.** Root layout tidak lagi menetapkan `robots` default.
- **Kutipan beranda stabil per siklus cache** (`lib/quote-store.ts`) agar teks
  Arab dan artinya ikut terkirim di HTML statis.

## Perubahan perilaku yang disengaja

- Penerjemahan parameter direktori (`?kategori=` ⇄ `?category=`) tidak lagi
  lewat redirect di server. Kedua bentuk diterima langsung, dan tautan keluar
  dibuat sesuai bahasa aktif, jadi hasilnya sama bagi pembaca.
- Pengalihan slug lama tidak lagi membawa query `?asal=daftar-doa`. Konteks
  direktori tetap utuh untuk URL kanonis (jalur normal dari daftar doa).
- Halaman direktori dan halaman doa kini menampilkan seluruh isi lebih dulu,
  lalu menyesuaikan sidebar/kategori setelah hidrasi.

## Slug berbahasa Inggris pada `/en/*/[slug]`

Rute bacaan sempat memakai slug Indonesia di kedua bahasa, sehingga
`/en/readings/peringatan-tentang-sihir-dan-bahayanya` tampil dengan slug
Indonesia. Sejak perbaikan ini setiap rute memakai segmen bahasanya sendiri:

- `/doa/<slug>` dan `/en/prayers/<slug_en>` (sudah benar sejak awal).
- `/tadabur/<slug>` dan `/en/readings/<slug_en>`.
- `readingSegment(entry, locale)` menjadi satu-satunya sumber segmen, dipakai
  kanonis, hreflang, peta situs, daftar pustaka, navigasi sebelumnya/berikutnya,
  dan `generateStaticParams` (hanya slug kanonis per bahasa yang diprerender).
- Slug bahasa lain tetap dilayani sebagai pengalihan `308` ke slug yang benar,
  dan `getReading()` menerima `slug_en` agar URL yang telanjur dibagikan tetap
  menemukan entri.
- `/api/koleksi` ikut mengirim `slug_en` supaya kartu koleksi berbahasa Inggris
  menautkan slug kanonis tanpa lompatan pengalihan.

## Verifikasi

- `npm run build`: 827 halaman, 0 galat.
- Header setelah build (`npm start`):
  `/doa/*` dan `/en/prayers/*` `s-maxage=300, stale-while-revalidate=3300`;
  `/indeks`, `/en/directory`, `/dzikir`, `/tadabur` `s-maxage=300`;
  `/` dan `/en` `s-maxage=3600`.
- TTFB lokal setelah cache: 70–190 ms (sebelumnya 1,2–4,0 dtk di produksi).
- HTML statis halaman doa: canonical benar, 1 jejak navigasi, 6 tautan doa,
  2 blok JSON-LD, tanpa meta robots ganda.
- `/doa/tidak-ada-xyz` → `404`; `/en/prayers/doa-keluar-rumah-2` → `308` ke
  `/en/prayers/du-a-when-leaving-the-house`; `/halaman-tidak-ada` → `404`.
- `sitemap.xml`: 802 URL, 694 dengan `lastmod`.
- Halaman direktori statis memuat seluruh tautan doa tanpa JavaScript.
- Halaman dzikir statis memuat bacaan pagi dan petang (≈33 ribu karakter teks).
- `npm test` (core, home-language, ai-rate-limit) lulus; `tsc --noEmit` dan
  `eslint app components lib` bersih.

## Tindak lanjut di luar kode

1. Kirim ulang `https://doa.ai.id/sitemap.xml` di GSC, lalu minta pengindeksan
   manual untuk 5–10 URL: beranda, `/indeks`, `/dzikir`, dua halaman doa.
2. `https://www.doa.ai.id/` mengembalikan `404` (bukan pengalihan). Tambahkan
   alias domain `www` di Netlify yang mengalihkan ke domain utama.
3. Publikasi doa baru terlihat di CDN paling lambat 5 menit (`revalidate: 300`).
   Bila butuh seketika, panggil `revalidateTag('korpus')` dari aksi admin.
4. Kandidat berikutnya: halaman kanonis per kategori direktori (sekarang semua
   varian `?kategori=` ber-canonical ke `/indeks`), dan gambar `opengraph-image`
   agar pratinjau tautan tidak kosong.
