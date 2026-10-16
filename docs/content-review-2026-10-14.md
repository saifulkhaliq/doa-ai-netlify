# Telaah korpus dan pembaca DOA-AI

Supabase `ecqhqzrvplublsxuemuo` memuat 200 entri: 139 doa/dzikir dan 49 materi tadabur/tilawah tayang, serta 12 tetap draf. Sebanyak 180 draf baru diterbitkan setelah telaah berbantuan AI; delapan entri yang sebelumnya tayang dipertahankan setelah diperiksa ulang. Nama penelaah dicatat sebagai **Codex — telaah berbantuan AI**, beserta tanggal dan bukti. Status terverifikasi bukan klaim bahwa semua penilaian hadis disepakati ulama.

## Keputusan konten

- 139 entri Quran asal dibandingkan dengan kata kanonik Tanzil 1.1. Petikan doa dipisahkan dari narasi dengan `...`; arti dan transliterasi mengikuti petikan tersebut. Bacaan surah lengkap yang memiliki konteks dzikir dipertahankan lengkap.
- Delapan alias dipertahankan sebagai draf dengan `duplicate_of`. Entri yang memuat narasi atau tilawah panjang mempunyai jenis `ayat_renungan` dan tidak masuk pencarian doa.
- Riwayat yang berbeda penilaian diputuskan per entri menurut penilai dan bukti yang jelas; koreksi keputusan sebelumnya dijelaskan pada telaah tahap 3. Kesahihan teks ayat dibedakan dari kekuatan riwayat pengkhususan waktu/jumlahnya.
- Transliterasi dibedakan menurut bahasa, misalnya `sy/ṡ/ż` dan `sh/th/dh`, dengan artikel `al-` ditulis ortografis. Ini bantuan baca, bukan panduan semua hukum tajwid.
- Arti hanya menerjemahkan lafaz. Petunjuk pembacaan dan komentar berada dalam konteks atau catatan sumber.

## Jadwal dan publikasi

`dzikir_schedule` menghubungkan 25 teks kanonik dengan 38 jadwal: 19 pagi, 19 petang, dan 13 teks bersama. Waktu, urutan dan pengulangan terstruktur; tidak ditebak dari judul/catatan. Menyembunyikan bacaan bersama hanya mengubah tampilan, bukan anjuran melewatkan pembacaan pada sesi lainnya.

Database dan validasi aplikasi menolak publikasi tanpa teks serta konteks dua bahasa, sumber beralamat HTTPS, penilaian riwayat dua bahasa, bukti, penelaah, tanggal, dan hasil terverifikasi. Entri alias dan ayat renungan tidak diterbitkan sebagai doa. Perubahan isi pada entri tayang harus ditelaah kembali dan bukti diperbarui; gerbang teknis tidak bisa membuktikan kebenaran materi sendiri.

Seed doa memuat 139 entri tayang; seed pembaca terpisah memuat 49 bacaan. Materi doa dipisah ke berkas Quran dan hadis agar pembaruan per bagian mudah diperiksa. Metadata hak cipta Tanzil disertakan pada bagian yang memuat teksnya. Cadangan sebelum audit dan laporan per entri diserahkan kepada pemilik proyek; draf tetap berada di Supabase.

## AI dan koleksi

AI hanya memilih ID kandidat yang ada. Arab, arti dan sumber berasal dari server. Alasan bebas keluaran model tidak ditampilkan. Pencarian memakai dua bahasa, konteks, bentuk kata umum Inggris, dan sinonim Indonesia; kata umum tidak dihitung sebagai kecocokan. Petikan yang saling mencakup tidak disajikan bersama dalam satu daftar kandidat.

Koleksi menyimpan ID, kemudian memuat isi publik terbaru. Entri yang ditahan tidak ditampilkan melalui salinan lama. Penyimpanan browser yang diblokir memakai memori sesi; hasilnya tidak bertahan setelah halaman ditutup.

## Validasi dan migrasi

Jalankan `npm test`, `npm run lint`, `npx tsc --noEmit`, dan `npm run build`. Uji inti mencakup gerbang publikasi, jadwal, pencarian bilingual, alias, sesi admin, isolasi ID AI, input API dan koleksi yang ditahan. Pembaca diuji dengan filter, navigasi, hitungan, bahasa dan sentuhan geser pada layar ponsel.

Migrasi skema yang telah diterapkan melalui Supabase MCP:

- `20261013160446_corpus_review_metadata_and_dzikir_schedule.sql`
- `20261013212309_require_evidence_for_corpus_publication.sql`

Nama berkas mengikuti versi yang benar-benar tercatat pada server. CLI lokal gagal menginisialisasi direktori konfigurasi di luar workspace. Migrasi historis bernomor pendek di repo sudah merupakan jalur lama; rekonsiliasikan baseline dan riwayat server sebelum memakai `db push`, agar SQL lama tidak dijalankan ulang. Publikasi konten dilakukan sebagai perubahan data yang dilindungi versi snapshot, bukan skrip bulk auto-approve.

Advisor Supabase tidak lagi melaporkan peringatan mutable search_path pada fungsi timestamp. Info `heartbeat` tanpa kebijakan tetap berarti RLS menutup akses publik. Indeks baru yang belum digunakan tidak dihapus berdasarkan statistik sesaat.

Audit npm saat pekerjaan ini menemukan lima temuan tinggi pada rantai alat pengembangan terkait `braces <=3.0.3`; registry masih menyediakan 3.0.3 sebagai versi terbaru. Tidak dilakukan downgrade paksa Next.js. Tindak lanjuti ketika upstream merilis perbaikan.

## Telaah lanjutan atas 84 draf

Seluruh 84 draf awal ditelaah kembali. Sebanyak 18 diterbitkan setelah revisi; sisanya adalah 50 materi tadabur/tilawah, delapan alias dan delapan entri dengan pengkhususan riwayat yang diperselisihkan. Keputusan draf tidak berarti ayat Quran tidak sahih atau makna doa tidak boleh dimohonkan.

Petikan ikrar tawakal dan pujian diklasifikasikan sebagai dzikir, bukan disebut permohonan langsung. Entri Maryam 19:7–15 dipersempit menjadi permohonan pada ayat 10; nomor sumber, kedua makna, dan transliterasi ikut diselaraskan. Kisah yang tidak memuat bacaan doa diberi judul dan konteks yang khusus untuk ayatnya.

Isti‘adzah pada entri duas-174 dikembalikan kepada petikan Abu Dawud 775, tanpa menggabungkan takbir dari versi berbeda. Entri kurban duas-378 menyajikan tasmiyah dan takbir dengan dasar Bukhari 5565; tambahan impor tidak dimasukkan. Hasbiyallahu diterbitkan sebagai petikan At-Taubah 9:129 tanpa ketentuan tujuh kali. Salawat umum dipisahkan dari hitungan sepuluh kali dan janji syafaat khusus; formulanya berasal dari Hisn, bukan dianggap lafaz ayat atau hadis sahih tersendiri.

Fitrah Islam petang dipulihkan: Hisn 90 menyatakan varian amsayna secara eksplisit; riwayat pagi–petang Ahmad 15363 dinilai sanadnya sahih oleh Ibnu Baz (Majmu Fatawa 26/32), sebagaimana dicatat pada Dorar. Redaksi din tidak dicampur dengan redaksi sunnah pada jalur lain. Jadwal petang bertambah satu bacaan; bacaan Hasbiyallahu dan salawat umum tetap berada di pencarian, tanpa jadwal pengkhususan yang dipersoalkan.

Tilawah As-Sajdah, Al-Mulk, dan sepuluh ayat awal Al-Kahf memakai teks kanonik Tanzil. Pengantar hadis dan komentar dipisahkan dari arti ayat; terjemahan dua bahasa dirapikan dan batas field admin diperiksa. Materi ini tetap draf karena pembaca doa bukan pembaca tilawah lengkap. Cadangan 84 draf sebelum revisi, hasil lengkap, dan tabel keputusan diserahkan kepada pemilik.

Pembaruan database dibatasi pada 84 ID yang ditelaah, dengan pemeriksaan updated_at untuk menghindari menimpa perubahan bersamaan. Tidak ada entri dihapus; riwayat impor tetap dipertahankan.

Pemeriksaan silang juga memperbaiki makna dzikir fitrah pagi yang sudah tayang: klausa terakhir merujuk kepada Ibrahim, dan ungkapan salawat yang tertulis dalam Arab dijelaskan pada kedua arti. Koreksi ini tidak mengubah status, lafaz Arab atau jadwal.

## Pembaruan tahap 3

Hasil 16 Oktober 2026 menggantikan keputusan penahanan yang terlalu menyamaratakan perbedaan derajat: lima entri diterbitkan dengan atribusi sahih/hasan serta penilaian pembanding, satu tahlil dijadikan alias, dan dua riwayat tetap ditahan dengan catatan perubahan penilaian. Lihat [telaah tahap 3](content-review-2026-10-16.md) untuk alasan dan bukti lengkap. Bagian telaah 84 draf di atas mencatat hasil historis tahap sebelumnya.

## Ruang baca tahap 4

Sebanyak 49 materi tadabur/tilawah kini diterbitkan di pembaca tersendiri, dan ayat 21:85 menjadi alias bacaan 21:85–86. Pencarian AI, koleksi doa dan jadwal tetap memisahkan materi tersebut dari 139 doa/dzikir. Catatan tahap sebelumnya di atas bersifat historis; lihat [ruang tadabur dan tilawah](reading-library-2026-10-16.md) untuk hasil terbaru dan verifikasinya.

