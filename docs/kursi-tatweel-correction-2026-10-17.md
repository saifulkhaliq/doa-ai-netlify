# Pemulihan tatweel Ayat Kursi — 17 Oktober 2026

Pengguna menunjukkan bahwa tiga bentuk yang dibandingkan tidak identik.
Pemeriksaan sebelumnya mengabaikan U+0640 TATWEEL dan karena itu meloloskan
perbedaan antara teks web dan sumber Utsmani. Kesimpulan “cocok persis”
tidak tepat untuk dua salinan Ayat Kursi tersebut.

## Perubahan yang diterapkan

- Sebelum: ئَُودُهُۥ
- Sesudah: يَـُٔودُهُۥ
- Sumber: Tanzil Uthmani 1.1, Al-Baqarah 2:255, XML dengan sidik SHA-256
  yang sudah tercatat dalam data/arabic-audit-manifest.json.
- Urutan awal yang dipertahankan: U+064A YA, U+064E FATHA,
  U+0640 TATWEEL, U+0654 HAMZA ABOVE, U+064F DAMMA.

Ya tetap ada dalam teks lama, tetapi tatweel sebelum hamzah tidak ada.
Tatweel di posisi ini berhubungan dengan penempatan hamzah; tidak boleh
dihapus sebagai pembersihan dekoratif. Ini pemulihan urutan karakter
sumber Utsmani, bukan konversi ke Imlai atau penggantian hamzah ke waw.

Perbaikan menyentuh dzikir-pagi-2 dan alias draf quran-dua-2-255.
Status publikasi tetap. Tidak ada penggantian transliterasi atau arti
karena bacaan dan makna tidak berubah. Hanya satu U+06E5 SMALL WAW pada
akhir kata; tidak ada duplikasi tanda kecil waw.

## Audit yang diperketat

Perbandingan kanonik kini hanya mengabaikan spasi. Tatweel, huruf, harakat,
hamzah, dan tanda Quran harus sesuai dengan kata rujukan.
Pemeriksaan ketat sebelum perbaikan menemukan dua kegagalan di atas;
147 entri Quran lainnya cocok. Setelah perbaikan seluruh 149 entri Quran
cocok tanpa mengabaikan tatweel.

Tujuh uji pembanding mencakup hilangnya tatweel, hilangnya ya,
penggandaan small waw, perubahan kursi hamzah, harakat/tanda hilang,
batas kata, urutan petikan, dan klasifikasi alias Quran.
Audit 188 seed terbit, salinan 200 entri, dan pengujian inti aplikasi lulus.

SQL perbaikan disimpan di
supabase/data-fixes/2026-10-17-kursi-tatweel.sql.
Pembaruan dibatasi pada dua ID dan sidik teks sebelum yang diketahui;
jika teks lain ditemukan, transaksi berhenti untuk pemeriksaan ulang.
Sidik MD5 sebelum: ae9b3aa2a48460356748c7c4044f5bd2.
Sidik MD5 sesudah: 8aa1eb2ea6ec1d7da98c12b23632235e.
Hasil pembacaan ulang database mengonfirmasi bentuk kanonik dan status
satu terbit/satu draf; bukan hanya perubahan seed lokal.

## Rujukan

- [Tanzil: teks Utsmani](https://tanzil.net/docs/Uthmani)
- [Tanzil: unduhan teks](https://tanzil.net/download/)
- [Ayat Kursi di Quran.com](https://quran.com/2/255)

Catatan ini mengoreksi toleransi tatweel pada laporan 16 Oktober,
bukan membatalkan kebijakan Quran Utsmani dan hadis Imlai.
