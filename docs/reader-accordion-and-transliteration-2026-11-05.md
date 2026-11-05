# Accordion, judul kartu, dan panduan transliterasi

Klarifikasi pengguna pada 5 November 2026 mengganti area scroll internal hasil
beranda dengan accordion. Permintaan berikutnya menambahkan panduan transliterasi
publik pada `/tentang` dan `/en/about`.

## Perilaku kartu dan preferensi

- Arab dan panduan konteks tetap terlihat. Empat bagian opsional—transliterasi,
  arti, sumber, kapan dibaca—masing-masing memiliki judul accordion.
- Checklist tercentang berarti terbuka; tidak tercentang berarti tertutup.
  Judul bagian tetap tersedia saat isinya tertutup. Tombol judul mengubah
  preferensi yang sama, sehingga semua kartu dan checklist tetap selaras.
  Keterangan di atas hasil menjelaskan bahwa pengaturan berlaku untuk semua hasil.
- Gunakan kunci lama `doa-ai-home-reading-v1`; tidak perlu migrasi preferensi.
  Default empat opsi tetap aktif. Fallback memori saat storage ditolak tetap berlaku.
- Tidak ada batas tinggi atau scrollbar di dalam kartu. Gulir halaman berjalan
  biasa. Jangan mengubah provider pencarian, situasi, urutan hasil atau sesi dzikir.
- `PrayerSection` memakai tombol di dalam heading, `aria-expanded`, `aria-controls`,
  ID panel unik dari React `useId`, dan `hidden` pada panel tertutup. Tombol bekerja
  dengan Enter/Space; tautan dalam panel tertutup tidak masuk urutan fokus.
  Polanya mengikuti [WAI-ARIA APG](https://www.w3.org/WAI/ARIA/apg/patterns/accordion/).
- Halaman detail dan koleksi tetap dapat memakai bagian biasa tanpa kontrol
  preferensi. Perubahan accordion ini ditujukan pada hasil pencarian beranda.

## Duplikasi situasi dan judul

`repeatsPrayerTitle` hanya membandingkan label tampilan: trim spasi tepi dan
abaikan satu titik terakhir. Misalnya, “Menyebut nama Allah ketika terlupa sebelum
makan.” sama dengan judul tanpa titik. Tanda baca di tengah, kata yang berbeda,
huruf besar/kecil, serta tanda tanya tetap dibedakan. Tidak mengubah database,
Arab, slug, atau teks label yang memang berbeda. Berlaku untuk ID dan EN.

## Panduan transliterasi publik

`TransliterationGuide` ditampilkan sebelum kredit sumber di halaman Tentang.
Panduan menyatakan konvensi baca Latin korpus DOA-AI, bukan klaim bahwa seluruh
ejaan mengikuti standar nasional atau sistem akademik tertentu secara mutlak.

- Tabel 28 konsonan menggunakan ID `sy/ż/ṡ/‘/’` dan EN `sh/dh/th/ʿ/ʾ`.
  Hamzah ada pada tabel konsonan; alif dijelaskan bersama vokal panjang.
- Vokal pendek `a/i/u`, panjang `ā/ī/ū`, diftong `ay/aw`, tanwin `an/in/un`.
- Jelaskan konsonan bertitik, hamzah awal, tasydid, ta marbutah, serta variasi
  sambung/berhenti dan kata sandang yang sudah tercatat pada korpus. Jangan
  menyatakan transliterasi sebagai pengganti tajwid atau terjemahan.
- Tabel semantik mempunyai caption, header kolom dan header baris. Grid empat
  kelompok menjadi empat kolom pada layar lebar dan dua pada ponsel, tanpa
  scrollbar horizontal. Vokal dan penjelasan memakai grid responsif terpisah.
- Seluruh contoh Arab memakai `ArabicText` dan font yang sudah disetujui;
  contoh huruf/harakat merupakan bahan ajar, tidak ditambahkan ke korpus doa.
- Jika konvensi korpus kelak berubah, perbarui tabel, contoh, dua bahasa dan
  pedoman editorial secara bersamaan. Jangan mengambil pedoman dari script
  transliterasi lama yang tidak lagi mencerminkan korpus terkini.

## Regresi yang harus diperiksa

Checklist dan tombol accordion harus sinkron pada lebih dari satu kartu, termasuk
ketika semua bagian tertutup. Uji navigasi keyboard, locale tanpa pencarian ulang,
reload, storage ditolak, dan tidak adanya scroll internal. Uji contoh judul bertitik
pengguna serta situasi yang benar-benar berbeda. Pada Tentang, periksa empat tabel,
seluruh 28 pasangan, konvensi aktif, pergantian bahasa, layar 320/390/1440 piksel,
kontras, dan tidak adanya luapan horizontal. Jalankan tes, lint dan build produksi.

Validasi lokal: tes inti dan build produksi lulus; lint tidak memiliki error
(satu peringatan lama import tes yang tidak digunakan). Chrome memverifikasi
sinkronisasi empat accordion pada dua kartu, Enter/Space dan urutan fokus,
persistensi ID/EN dan reload, fallback storage, judul bertitik pada halaman
detail sebenarnya, 28 pasangan konsonan dua bahasa, dan layout 320/390/1440.
