# Navigasi hasil, bahasa dokumen, dan label derajat hadis

Arahan pengguna, 6 November 2026 (Asia/Jakarta).

## Kembali ke panel pencarian

- `BackToSearch` menampilkan tombol melayang bergaya toast hanya saat ada
  hasil pencarian dan seluruh panel pencarian telah melewati batas bawah
  header tetap di bagian atas layar. Panel yang masih terlihat sebagian
  tidak memunculkan tombol. Tidak tampil saat idle, loading, kosong atau error.
- Teks ID: **Kembali ke pencarian**; EN: **Back to search**. Panah ke atas
  bersifat dekoratif. Ini tombol navigasi biasa, bukan alert/live announcement.
- Penyempurnaan mobile: di bawah 768 px, tampilkan ikon saja dalam tombol
  48 × 48 px. Mulai 768 px (tablet/desktop), tampilkan ikon beserta teks.
  `aria-label` ID/EN tetap tersedia pada semua ukuran layar.
- Posisi mengikuti safe area bawah dan batas konten desktop, target sentuh
  minimal 48 px, kontras gelap/terang, fokus keyboard terlihat. Header dan
  dialog tetap berada di atasnya. Ruang scroll bawah membantu fokus tetap terlihat.
- Aktivasi menggulir ke panel dan memindahkan fokus ke section berlabel,
  bukan membuka keyboard textarea. Tidak mengirim pencarian, mengganti input,
  atau menghapus hasil. Reduced motion memakai scroll instan.
- Pengukuran scroll/resize dibatasi satu kali per animation frame; perubahan
  tinggi textarea/panel/header juga diamati. Jangan mengandalkan perubahan
  intersection saja karena scroll lompat dapat melewati panel sekaligus.
- State pencarian tetap milik `HomeSearchProvider` di root bersama. Keadaan
  tombol bersifat presentasional dan tidak disimpan di browser storage.

## Bahasa dan terjemahan otomatis

- `Document` adalah pembungkus `<html>` bersama yang menggunakan pathname:
  `/en` dan turunannya memakai `lang="en"`; halaman ID memakai `lang="id"`.
  Client Component ini juga dirender server sehingga HTML awal sudah benar.
  Pertahankan root bersama; memisahkan root ID/EN menyebabkan full reload dan
  hilangnya state pencarian dalam memori.
- `LocaleProvider` tetap memperbarui bahasa saat navigasi/locale aktif berubah.
  Teks Arab mempertahankan `lang="ar"` dan `dir="rtl"` pada elemennya sendiri.
- Root memasang `translate="no"` dan class `notranslate`. Metadata global
  menambahkan `google: notranslate` serta `googlebot: notranslate`, sambil
  mempertahankan index/follow dan metadata halaman yang sudah ada.
- Ini instruksi kepada browser/penerjemah yang mendukungnya, bukan mekanisme
  yang dapat melarang semua ekstensi atau terjemahan manual. Bahasa ID/EN
  resmi situs tetap dapat dipilih melalui kontrol bahasa.
- Referensi: [atribut HTML translate](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/translate),
  [Chromium Translate](https://chromium.googlesource.com/website/+/HEAD/site/developers/design-documents/translate/index.md),
  [Google robots notranslate](https://developers.google.com/search/docs/crawling-indexing/robots-meta-tag).

## Label penilaian sumber

`SourceGrade` dipakai bersama pada kartu doa, dzikir, dan bacaan. Gunakan
radius `rounded-md` (6 px), tinggi baris yang nyaman, lebar maksimum 100%,
dan wrap teks panjang. Tampilkan penilaian selengkapnya; jangan memotongnya
atau hanya menyediakannya saat hover. Tanda `-`, nilai kosong, dan placeholder
Quran lama tetap tidak menghasilkan span. Nilai sumber di database tidak berubah.

## Pemeriksaan regresi

- Periksa HTML awal dan halaman tanpa JavaScript untuk ID/EN, termasuk detail
  dinamis; periksa lang dan semua penanda notranslate setelah navigasi.
- Beranda: idle → hasil → scroll → kembali; panel masih tampak sebagian;
  keyboard Enter/Space; lebar 320/390/1440 px; reduced motion; textarea resize;
  loading/no-match/error. Pastikan tombol tidak mengirim request baru.
- Ganti bahasa sesudah hasil dan saat request masih berjalan: input, hasil,
  urutan dan jumlah request tidak berubah. Tidak ada hydration error.
- Dzikir: sesi pagi/petang, filter bersama, halaman aktif dan hitungan tetap
  sama saat ganti bahasa, termasuk ketika storage ditolak. Gunakan daftar
  lengkap di [panduan state dzikir](dhikr-reader-state.md).
- Periksa label derajat panjang pada layar kecil: seluruh teks terbaca,
  beberapa baris diperbolehkan, radius kecil, tanpa overflow horizontal.

Ketetapan rate limit sementara dicatat terpisah di
[keputusan sementara 6 November](ai-rate-limit-interim-decision-2026-11-06.md).

## Validasi 6 November 2026

- `npm test`, lint kode aplikasi (`app components lib tests netlify`) dan
  build produksi: lulus.
- Browser terhadap build produksi lokal: delapan rute ID/EN tanpa JavaScript,
  HTML awal/metadata, tombol kembali pada 320/390/1440 px, keyboard/fokus,
  reduced motion, label derajat beberapa baris, keadaan tanpa hasil/error/loading,
  dan perpindahan bahasa saat/sesudah pencarian: lulus, tanpa page error.
- Dzikir pagi halaman 5 dan hitungan, sesi petang dan filter bersama,
  pergantian ID/EN, reload, serta fallback saat storage ditolak: lulus.
- Produksi: commit `980a45e`, deploy Netlify `6aed4ecf44dfefb43179f798`.
  Pemeriksaan browser terhadap `https://doa.ai.id` lulus untuk HTML awal
  tanpa JavaScript, bahasa/notranslate, tombol pada tiga lebar layar,
  keyboard/fokus/reduced motion, derajat beberapa baris, state pencarian
  saat/sesudah ganti bahasa, dan progres dzikir dengan/tanpa storage.
  Pengujian scroll menunggu animasi gulir otomatis selesai sebelum mensimulasikan
  gulir pengguna berikutnya agar dua gerakan tidak saling membatalkan.
