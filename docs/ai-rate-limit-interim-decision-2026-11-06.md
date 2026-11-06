# Ketetapan sementara: batas pencarian AI

**Status: berlaku sementara; wajib ditinjau ulang.** Ditetapkan pengguna pada
6 November 2026 (Asia/Jakarta). Review awal ditargetkan pada **13–20 November
2026**, setelah tersedia 1–2 minggu data penggunaan yang cukup. Jika data
belum memadai, catat kekurangannya dan tetapkan waktu review berikutnya.

## Keputusan yang berlaku

Pertahankan **10 permintaan valid per 60 detik bergulir per IP** dengan
implementasi atomik Supabase yang sudah terpasang. Kuota dibagi lintas bahasa,
instance, dan endpoint AI. Saat ini pencarian langsung/pemulihan pada endpoint
yang sama juga menghabiskan slot. Ketetapan ini tidak mengubah kode kuota.

Dasar sementara: alur DOA-AI melibatkan mengetik situasi, menunggu hasil dan
membaca doa. Log provider 1–5 November menunjukkan rata-rata respons berhasil
sekitar 12–19 detik per hari. Log dapat mencakup pengujian dan percobaan ulang
provider; ini bukan bukti batas ideal untuk satu pengguna atau satu IP.

## Hal yang harus dinilai pada review

- **Akses pengguna biasa:** frekuensi dan proporsi 429, waktu pemulihan,
  keluhan dan penggunaan bersama pada Wi-Fi masjid/kantor atau NAT seluler.
  IP tidak identik dengan satu orang.
- **Pemulihan:** satu tindakan pencarian bisa menghasilkan request AI dan
  satu request pencarian langsung saat layanan gagal, sehingga memakai dua slot.
- **Biaya:** sepuluh request per menit masih memungkinkan sekitar 600 per jam
  per IP. Tinjau token, provider retry, cache, biaya aktual dan total trafik;
  batas IP tidak membatasi seluruh pengeluaran situs.
- **Kualitas data:** pisahkan pengujian internal dari penggunaan publik bila
  dapat dikenali secara andal. Jangan menyimpulkan optimal dari jumlah harian
  atau log provider saja.

Data review sebaiknya berupa agregat jumlah request, 429, latensi, pemulihan,
dan biaya. Tidak perlu menyimpan isi situasi atau IP mentah. Tabel kuota saat
ini dibersihkan secara berkala saat ada trafik dan **bukan histori 429**;
pastikan sumber metrik tersedia sebelum menarik kesimpulan mengenai penolakan.

## Kandidat penyempurnaan setelah review

1. Pisahkan kuota AI dari pencarian langsung agar pemulihan tidak menghabiskan
   jatah AI pengguna. Pencarian langsung tetap memerlukan pembatasan sendiri.
2. Tambahkan batas anggaran AI global/harian serta pemantauan biaya provider.
3. Bila penggunaan bersama nyata-nyata terhambat, pertimbangkan batas per sesi
   dengan batas IP yang lebih longgar. Sesi anonim mudah dibuat ulang sehingga
   tidak boleh menjadi satu-satunya pengendali penyalahgunaan.

Angka baru ditentukan berdasarkan temuan review dan anggaran; belum ada
perubahan angka atau kebijakan lanjutan yang disetujui. Catat keputusan review,
bukti, alasan dan tanggal review berikutnya di dokumen ini.

Detail implementasi dan pengujian ada di
[panduan rate limit](ai-rate-limit-and-reading-guidance-2026-11-05.md).

## Catatan review

Belum dilakukan.
