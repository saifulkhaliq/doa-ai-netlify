# Batas dan nomor ayat — 17 Oktober 2026

Surat Al-Ikhlas, Al-Falaq, dan An-Nas kini diberi penanda pada setiap akhir
ayat: masing-masing 4, 5, dan 6 ayat. Basmalah ditampilkan terpisah tanpa
nomor pada ketiga surat tersebut. Pembaca tadabur/tilawah memakai penanda
yang sama pada batas ayat yang sudah ada.

Nomor adalah lapisan tampilan, tidak disisipkan ke arab di database atau
seed. Semua huruf, harakat, tatweel dan tanda Quran tetap utuh.
Batas tidak ditebak dari tanda waqaf, tanda baca, atau keluaran AI:
data/dhikr-verse-manifest.json mencatat setiap ayat pendek yang sudah
dicocokkan persis dengan Tanzil Uthmani 1.1. Jika teks dari API berubah
selain spasi, komponen kembali menampilkan teks asli tanpa menerapkan
batas yang mungkin sudah tidak sesuai.

KFGQPC HAFS 0.18 membentuk angka Arab-India menjadi penanda bernomor
bergaya mushaf. Kirim angka sebagai satu rangkaian agar nomor dua/tiga
digit dibentuk bersama. Jangan menambahkan U+06DD atau menumpuk bingkai
manual; pengujian visual menunjukkan hal itu menghasilkan bingkai ganda.
Font asli dan lisensinya tidak diubah. Penanda diberi nama aksesibel
“Ayat N” / “Verse N”, dan dijaga bersama kata terakhir agar tidak terpisah
sendiri di baris berikutnya.

Komponen dipakai oleh kartu doa (termasuk koleksi), pembaca dzikir, dan
pembaca tadabur. Tidak ada perubahan identitas bacaan, kursor, hitungan,
filter, atau penyimpanan preferensi.

Istilah Indonesia diseragamkan dari Surah/surah menjadi Surat/surat pada
judul, konteks, arti, serta metadata sumber dan catatan yang terkait.
Bidang bahasa Inggris tetap memakai istilahnya sendiri. Pembaruan database
10 entri termasuk alias draf dicatat pada
supabase/data-fixes/2026-10-17-surat-terminology.sql.
Transaksi berhenti bila nilai sebelumnya sudah berubah; jangan menjalankan
ulang patch yang sudah diterapkan tanpa menelaah kondisi datanya.

Validasi:
- Seluruh 15 batas ayat dan 3 basmalah cocok persis dengan sumber Tanzil.
- Pemeriksaan kanonik Arab terbit dan pengujian pembanding Arab lulus.
- Pengujian inti mencakup jumlah ayat, alias, basmalah, penolakan teks
  yang berubah, dan pembentukan angka satu/dua/tiga digit.
- Lint dan build produksi diperiksa sebelum penggabungan.
- Tampilan desktop: satu bingkai untuk satu nomor, termasuk 10–15 pada
  surat panjang; halaman tetap pada bacaan 2 saat berpindah ID ke EN.
- Tampilan 390 piksel: 4/5/6 penanda, tanpa overflow atau penanda terpotong.
- Sidik Arab, seluruh bidang English, dan status publikasi 200 entri
  database sama sebelum dan sesudah pembaruan istilah.
