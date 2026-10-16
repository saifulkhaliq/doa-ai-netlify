# Pencarian korpus admin

Pada /admin, bagian Korpus doa dapat dicari dari teks Arab, arti Indonesia dan
Inggris, judul serta ID. Pencocokan kata tidak membedakan kapital, mengabaikan
harakat/tatwil/tanda arah, dan melipat variasi alif serta ya yang umum. Semua
kata harus cocok pada entri yang sama, termasuk jika query mencampur bahasa.
Normalisasi hanya dipakai untuk pencarian; isi korpus tetap utuh.

Hasil difilter sebelum pagination. Query tetap saat berpindah tab Draf/Tayang;
perubahan query kembali ke halaman pertama. Jumlah hasil kedua tab ditampilkan,
beserta tautan pindah tab ketika tab aktif kosong dan tab lain mempunyai hasil.
Arti yang memuat kata pencarian tampil pada kartu agar kecocokannya jelas.

Pencarian berjalan pada korpus yang sudah dimuat oleh endpoint admin terlindungi.
Tidak menambah endpoint publik, akses draf, permintaan AI, atau perubahan database.

Validasi: uji pencocokan Arab berharakat/tanpa harakat dan alif waslah, Indonesia,
Inggris, query campuran, kapital dan kata yang tidak cocok; uji inti, lint dan
build. Komponen asli juga diuji di browser melalui halaman sementara lokal
dengan 25 data contoh publik: pindah tab, hasil kosong, arti yang cocok dan
pencarian setelah halaman kedua. Halaman pengujian dihapus sebelum publikasi;
akses admin produksi tidak dilewati atau dilemahkan.
