# Kuota AI dan keterbacaan panduan penyesuaian

Status kebijakan diperbarui 6 November 2026: **10/menit/IP adalah ketetapan
sementara yang wajib di-review**. Lihat [keputusan dan kriteria review](ai-rate-limit-interim-decision-2026-11-06.md).

Permintaan pengguna, 5 November 2026: contoh Arab pada panduan penyesuaian
diratakan ke kiri tetapi tetap RTL, label checklist disingkat, serta semua
endpoint AI dibatasi 10 permintaan per menit per IP.

## Tampilan yang dipertahankan

- Contoh dalam `PrayerArabic` memakai `prayer-example-arab`: `dir="rtl"`,
  `lang="ar"`, `text-align: left`, ukuran responsif 24–30 px dengan tinggi
  baris Arab yang sudah ada. Jangan membalik arah teks atau mengubah byte Arab
  untuk mengatur posisi. Tetap gunakan `ArabicText` dan font Hafs/Amiri asli.
- Checklist beranda ID: **Transliterasi**, **Arti**, **Sumber**,
  **Info kapan dibaca**. EN: **Transliteration**, **Meaning**, **Source**,
  **When to read**. Nama kunci, default, sinkronisasi accordion dan penyimpanan
  preferensi `doa-ai-home-reading-v1` tidak berubah.

## Batas permintaan

- Inventaris saat implementasi: hanya `POST /api/doa` memanggil `rankCandidates`
  dan provider AI. Endpoint pengaturan admin hanya menyimpan konfigurasi.
- Semua pencarian dengan input valid memakai `enforceAiRateLimit` sebelum
  pembacaan korpus, pengaturan, atau pemanggilan provider. Termasuk mode
  `langsung` dan permintaan pemulihan. Input tidak valid tetap ditolak 400;
  tidak memakai AI maupun slot kuota.
- Satu kuota bersama untuk IP yang sama di seluruh endpoint AI, bahasa,
  instance dan deploy yang menggunakan database/kunci sama. Jangan memakai
  bucket terpisah per bahasa, URL, atau provider. Sepuluh HTTP request dapat
  diterima pada jendela bergulir 60 detik; percobaan provider internal tetap
  bagian dari request yang sama. Pengguna di balik NAT berbagi kuota IP.
- `public.consume_ai_rate_limit` menggunakan UPSERT dan penguncian satu baris
  sampai transaksi selesai. Waktu dibaca setelah lock diperoleh. Maksimal
  sepuluh timestamp tersimpan. Penolakan tidak memperpanjang jendela.
- Hasil penolakan adalah **429**, JSON `code: RATE_LIMITED`, `retry_after`,
  header `Retry-After` (detik), dan `Cache-Control: private, no-store`.
  Browser menampilkan pesan ID/EN, mempertahankan input, dan tidak otomatis
  mencoba pencarian pemulihan setelah 429, termasuk respons non-JSON.
- Gangguan database, identitas IP, atau format hasil RPC menghasilkan **503**
  tanpa memanggil AI. Jangan menambahkan fallback kuota dalam memori pada
  production: itu membuka kuota baru pada setiap instance.

## Batas kepercayaan dan penyimpanan

- Production saat ini berjalan di Netlify. `SITE_ID` adalah variabel runtime
  Netlify yang dicadangkan; `NETLIFY` sendiri merupakan variabel build dan
  tidak boleh diandalkan untuk mendeteksi runtime Functions.
- IP berasal hanya dari `x-nf-client-connection-ip` yang diisi Netlify.
  Jangan mempercayai `X-Forwarded-For`, `X-Real-IP`, cookie, atau ID kiriman
  browser. Migrasi hosting wajib mengganti resolver dengan identitas koneksi
  tepercaya dari platform baru. IP hilang/tidak valid menyebabkan 503.
- IPv6 dikanonisasi; IPv4-mapped IPv6 memakai bucket IPv4 yang sama.
- Database menerima HMAC-SHA256 dengan namespace tetap dan service-role key
  sebagai kunci, bukan IP mentah. Tidak ada situasi pengguna atau isi doa
  dalam tabel. Rotasi service key juga mereset identitas bucket.
- Tabel `ai_request_limits` mengaktifkan RLS dan tidak memberi akses kepada
  `PUBLIC`, `anon`, atau `authenticated`. Fungsi `SECURITY INVOKER` memiliki
  `search_path` kosong dan hanya dapat dieksekusi `service_role`. Service key
  hanya berada di server; korpus publik tetap dibaca dengan anon/RLS.
- Setiap pemanggilan membersihkan hingga 100 baris yang tidak aktif lebih
  dari 10 menit, dengan index dan `SKIP LOCKED`. Jika tidak ada trafik,
  pembersihan menunggu request berikutnya. Ini bukan penyimpanan histori.
- Development lokal tanpa identitas runtime Netlify memakai satu bucket
  loopback dalam memori dan mengabaikan header IP. Restart menghapus kuota
  development; production tidak boleh mengikuti perilaku ini.

## Panduan perubahan berikutnya

1. Setiap endpoint AI baru wajib memanggil guard bersama sebelum pekerjaan
   berbayar dan masuk inventaris di dokumen ini. Semua akses provider harus
   melalui handler yang dilindungi, termasuk endpoint admin untuk mencoba AI.
2. Terapkan migrasi database sebelum deploy kode yang memerlukan RPC.
3. Jalankan `npm test`, pemeriksaan lint kode aplikasi, dan `npm run build`.
4. Jalankan `tests/ai-rate-limit.sql` pada database yang telah dimigrasi.
   Uji ini memakai role server dan rollback, mencakup batas, expiry, IP
   terpisah, sliding window, serta penolakan akses anon/authenticated.
5. Uji permintaan serentak dengan satu key baru: maksimal sepuluh diizinkan.
   Uji production dengan pencarian langsung agar tidak memakai token AI;
   periksa 429, `Retry-After`, header IP palsu, dan pemulihan setelah expiry.
6. Periksa contoh penyesuaian ID/EN pada 320, 390 dan 1440 px: Arab tetap
   sama, kiri/RTL, ukuran minimal 24 px, tanpa overflow; periksa checklist
   dan state accordion setelah ganti bahasa dan reload.

## Bukti pengujian

- Unit/regresi: batas route sebelum korpus/provider, hash IP, IPv6,
  fail-closed, penolakan 429 tanpa retry, development expiry: lulus.
- SQL sebagai `service_role`, termasuk hak akses dan expiry: lulus.
- 20 panggilan database serentak: tepat 10 diterima, 10 ditolak; tidak ada error.
- Build produksi dan lint kode aplikasi (`app components lib tests netlify`):
  lulus. Lint seluruh direktori juga menjangkau skrip QA lokal yang diabaikan
  Git; skrip lokal lama memiliki temuan CommonJS yang tidak terkait perubahan.
- Browser ID/EN pada 320/390/1440 px: contoh Arab identik, kiri/RTL, 24–30 px,
  tanpa overflow. Label pendek, state setelah ganti bahasa/reload, pesan 429,
  tidak ada retry otomatis dan input tetap ada: lulus.
- Produksi, commit `a1e9423`, deploy Netlify `6aec9cf2f9aa9c1771603873`:
  12 pencarian langsung serentak pada satu koneksi HTTP/2 menghasilkan 10
  respons 200 dan 2 respons 429 (`Retry-After` 55/58 detik). Ketiga header
  `X-Forwarded-For`, `X-Real-IP` dan `X-Nf-Client-Connection-Ip` diganti-ganti
  oleh klien uji; kuota tetap bersama. Seluruh bucket database maksimal 10.
  Pengujian browser di atas juga lulus terhadap situs produksi.
  Catatan alat uji: fetch dengan pool koneksi keluar melalui beberapa IP;
  untuk menguji satu IP gunakan koneksi tetap, bukan menganggap satu proses
  selalu memiliki satu IP keluar. Uji expiry atomik dilakukan melalui SQL.
- Advisor: tidak ada temuan ERROR/WARN baru. INFO RLS tanpa policy pada tabel
  kuota disengaja: tidak ada akses pengguna, hanya server dengan service role.
  [Penjelasan advisor](https://supabase.com/docs/guides/database/database-linter?lint=0008_rls_enabled_no_policy).

Rujukan implementasi:
[Supabase database functions](https://supabase.com/docs/guides/database/functions),
[Netlify runtime environment](https://docs.netlify.com/build/functions/environment-variables/),
[Netlify client connection IP](https://answers.netlify.com/t/bandwidth-crazyness/71326).
Rate limit native Netlify memiliki jeda enforcement hingga 10 detik menurut
[dokumentasi](https://docs.netlify.com/manage/security/secure-access-to-sites/rate-limiting/);
penghitung Postgres dipilih untuk batas atomik pada request serentak.
