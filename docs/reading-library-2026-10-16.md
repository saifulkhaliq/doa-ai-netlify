# Ruang Tadabur & Tilawah

Tahap 4 menempatkan materi yang sebelumnya ditahan karena tidak berbentuk doa pada pembaca tersendiri: `/tadabur` dan `/en/readings`. Sebanyak 49 bacaan diterbitkan dari 50 entri yang diperiksa: 47 materi tadabur dan dua materi tilawah. Ayat 21:85 menjadi alias bacaan 21:85–86, dengan pengalihan ke posisi ayat tersebut. Tidak ada entri dihapus.

Jumlah akhir database adalah 200 entri: 139 doa/dzikir publik, 49 materi pembaca publik, dan 12 draf. Draf tersisa terdiri dari sepuluh alias dan dua riwayat Abu Dawud 5084 yang tetap ditahan sesuai telaah tahap 3. Jadwal tetap 19 pagi dan 19 petang.

## Dasar publikasi dan ketelitian teks

Teks 50 entri dibandingkan ulang secara persis dengan Tanzil 1.1. Kedua arti dan transliterasi dari telaah sebelumnya dipertahankan; tahap ini tidak mengklaim terjemahan ulang menyeluruh atau penelitian sanad baru. Konteks yang semula menjelaskan penahanan editorial diubah agar sesuai ruang baca. Tidak ditambahkan waktu, jumlah, atau janji keutamaan baru.

Nomor ayat merupakan elemen tampilan di luar lafaz. `reading-manifest.json` memuat rentang ayat dan posisi karakter pada teks yang sudah diperiksa. Seed dalam `data/readings/` menyertakan atribusi dan pemberitahuan hak cipta Tanzil pada setiap bagian. Pemeriksaan hash sebelum penyajian mencegah teks Arab yang berubah memakai posisi ayat lama; perubahan lafaz melalui admin harus disertai pembaruan manifest dan telaah sebelum dipasang kembali.

Satu bacaan tilawah memuat As-Sajdah dan Al-Mulk sebagai dua bagian; bacaan lain memuat sepuluh ayat awal Al-Kahf. Pembagian arti dan transliterasi mengikuti bagian surah, bukan disejajarkan secara keliru sebagai terjemahan per ayat. Tautan lompat membantu mencapai Arab, transliterasi, arti, dan surah berikutnya tanpa harus menelusuri seluruh halaman panjang.

## Pemisahan dari pencarian doa

`publicationIssues` menerima tujuan `prayer` atau `reading`; tujuan bawaan tetap `prayer` dan menolak materi ayat renungan. Pembaca menerima hanya `ayat_renungan`. Keduanya tetap memerlukan kelengkapan dua bahasa, bukti, tanggal, penelaah, jenis, dan sumber. Normalisasi membolehkan transliterasi tilawah sampai 16.000 karakter; batas doa tetap 4.000. Ini memperbaiki penolakan bacaan dua surah yang panjangnya melampaui batas doa pendek.

`getCorpusTayang` menyaring jenis doa/dzikir di permintaan database dan memeriksanya lagi sebelum dikembalikan. Materi pembaca tidak menjadi kandidat AI, anggota koleksi doa, atau baris jadwal dzikir. Korpus doa tetap 139. Daftar perpustakaan hanya mengambil ringkasan judul; teks lengkap dimuat per bacaan. Seed pembaca dipisahkan dari seed doa.

Migrasi `allow_reviewed_quran_readings` memperluas jenis yang dapat disetujui pada constraint publikasi, sambil mempertahankan seluruh syarat bukti dan kelengkapan. Tidak ada perubahan grant, kebijakan RLS, atau akses tulis publik. Uji dengan peran `anon` memastikan hanya 188 materi disetujui yang terbaca dan nol draf bocor. Advisor tidak menemukan peringatan keamanan baru; info lama `heartbeat` tanpa policy tetap berarti tabel itu tertutup untuk publik ([rujukan](https://supabase.com/docs/guides/database/database-linter?lint=0008_rls_enabled_no_policy)).

Pembaruan isi dilakukan dalam lima transaksi masing-masing sepuluh entri, dengan pemeriksaan `updated_at`. Permintaan transaksi tunggal yang lebih besar gagal pada pengiriman; pemeriksaan database memastikan belum ada perubahan sebelum beralih ke batch. Sesudah penerapan, status, alias, dan hash Arab serta kedua arti atas seluruh 50 entri dibandingkan dengan hasil telaah. Tidak ada persetujuan otomatis pada ingestion.

## Antarmuka dan verifikasi

Pembaca menyediakan pencarian judul/nomor ayat, filter Tadabur/Tilawah, URL detail stabil, pasangan bahasa, canonical dan hreflang, ukuran Arab 24/28/34, serta toggle transliterasi dan arti. Sumber tetap dapat dibuka pada akhir bacaan. Navigasi pustaka masuk menu utama dan menu ponsel; lima tautan utama memakai menu ringkas pada tablet untuk mencegah kepadatan header.

UI-UX Pro Max digunakan dengan prinsip keterbacaan, label nyata, fokus keyboard, target sentuh, dan pembatasan panjang baris. Pencarian pola desain menghasilkan pola promosi yang tidak sesuai; pola itu tidak dipakai. Panduan UX terverifikasi untuk panjang baris 65–75 karakter dan teks ponsel minimal 16px diterapkan dengan warna serta tipografi situs yang sudah ada, tanpa menambah keluarga font atau animasi.

Uji inti memeriksa 49 bacaan, penomoran, alias, batas transliterasi panjang, penolakan Arab yang berbeda dari manifest, dan isolasi dari doa. Uji HTTP memeriksa URL dua bahasa, metadata, tanda ayat terakhir kedua surah, pengalihan, ID tidak dikenal, dan nama properti prototipe. Lint, pemeriksaan tipe, build produksi, serta pemeriksaan ponsel dan desktop dilakukan sebelum penggabungan.

Next.js 16.4 dengan Cache Components memerlukan `generateStaticParams` agar `usePathname` pada provider bahasa dapat diprerender. Data Supabase tetap dimuat di dalam Suspense dan memakai `no-store`; tanggal publikasi tidak diabadikan sebagai isi statis ketika database tersedia. Bacaan yang diturunkan kembali ke draf tidak disajikan oleh store.

