# Tahap 5: bahasa produk dan verifikasi lanjutan

## Tanggung jawab penelaahan

Pengguna awam dibantu membaca, memahami, dan menyimpan doa. Mereka tidak diminta
mengaudit matan, terjemahan, atau sanad. Penelaahan sebelum publikasi menjadi
tanggung jawab proses editorial DOA-AI. Sumber tetap tersedia untuk transparansi,
beserta identitas telaah berbantuan AI dan perbedaan penilaian yang diketahui.
Ini tidak mengubah telaah AI menjadi pengesahan ulama atau jaminan tanpa salah.

Langkah ketiga beranda ID/EN diubah menjadi “Kamu membaca dan memahami” /
“You read and understand”. Catatan sesudah langkah menjelaskan penelaahan sebelum
publikasi. Bahasa ini berlaku untuk perubahan produk selanjutnya juga.

## Cakupan tahap ini

Snapshot database langsung: 200 entri, 188 tayang, 12 draf. Pemeriksaan struktur
meliputi ID unik, kelengkapan teks dan dua bahasa pada seluruh entri tayang,
status verifikasi, rujukan dan bukti telaah, serta hubungan alias. Hasil:
10 alias langsung ke entri tayang, tanpa rantai atau siklus; Arab dan arti ID/EN
alias sama dengan entri kanonik. Dua draf lainnya merupakan bacaan pagi/petang
dari satu riwayat. Audit struktur bukan telaah matan seluruh 200 entri pada tahap ini.

Telaah isi terarah terhadap empat rekaman:

- `dzikir-pagi-2` dan alias `quran-dua-2-255`: istilah Inggris “His Throne”
  diperjelas menjadi “His Kursi (Seat)” untuk `kursiyyuhu`, selaras dengan
  “Kursi-Nya” dalam Indonesia. [Quran 2:255](https://quran.com/2/255) memakai
  “Seat”; [Hisn 75](https://sunnah.com/hisn:75) memakai “Throne”. Ini pilihan
  terminologi untuk membedakan kursi dan arsy, bukan klaim semua terjemahan
  yang memakai “Throne” tidak sah. Istilah arsy di entri lain tidak diubah.
- `dzikir-pagi-18` dan `dzikir-petang-20`: dibandingkan kembali dengan
  [Abu Dawud 5084](https://sunnah.com/abudawud:5084) dan
  [Hisn 89](https://sunnah.com/hisn:89). Lafaz pagi sesuai; sumber Hisn memuat
  bentuk petang dan riwayat memerintahkan padanannya pada petang. Label daif
  al-Albani dan keterangan sanad hasan tetap dicatat terpisah. Tidak ditemukan
  bukti baru yang mengubah keputusan tahap 3; keduanya tetap draf di luar jadwal.
  Penghasanan lama al-Albani tidak dipresentasikan sebagai keputusan terakhirnya.

Tidak ada perubahan Arab, transliterasi, jumlah pengulangan, status publikasi,
atau jadwal. Tidak ada draf baru diterbitkan: sepuluh alias sudah terwakili oleh
bacaan tayang dan dua entri riwayat tetap ditahan. Nama penelaah tetap
**Codex — telaah berbantuan AI**. Bukti dan tanggal telaah disimpan dalam database;
seed aplikasi diselaraskan. Pembaruan memakai transaksi dan pemeriksaan
`updated_at` untuk menolak perubahan bersamaan.

## Validasi

Audit struktur database dan kesamaan alias; verifikasi ulang hasil pembaruan;
uji inti korpus/publikasi/dzikir; lint dan build produksi; pemeriksaan beranda
ID/EN setelah publikasi. Tahap ini tidak mengklaim verifikasi ulang semua sanad,
terjemahan, atau transliterasi korpus secara menyeluruh.
