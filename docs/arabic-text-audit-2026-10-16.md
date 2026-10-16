# Audit aksara Arab — 16 Oktober 2026

> Dikoreksi 17 Oktober: pengabaian tatweel meloloskan dua salinan Ayat Kursi
> yang tidak identik dengan sumber. Tatweel sudah dipulihkan dan audit kini
> hanya mengabaikan spasi. Lihat [koreksi](kursi-tatweel-correction-2026-10-17.md).

## Kebijakan yang ditetapkan pengguna

Al-Qur’an tetap Utsmani; lafaz hadis memakai Imlai. Tentukan jenis teks
berdasarkan isi kutipan, bukan semata-mata nama kitab atau URL utama.
Contohnya, duas-258 dan duas-340 memuat ayat dengan dalil pengamalan hadis:
ayatnya tetap Utsmani. Jangan mengubah semua teks menjadi Imlai dengan
penggantian huruf, penghapusan harakat, atau penghilangan tanda mushaf.

## Cakupan dan hasil

Salinan audit memuat 200 entri Supabase: 188 disetujui dan 12 draf.
Sidik MD5 Arab seluruh 200 entri cocok dengan salinan yang diperiksa;
188 entri terbit juga cocok dengan seed aplikasi menurut urutan impor
yang sebenarnya (ID pertama yang dipakai).

| Kelompok teks | Terbit | Draf | Pemeriksaan tahap ini |
| --- | ---: | ---: | --- |
| Al-Qur’an | 140 | 9 | Kata, huruf, harakat, dan tanda dibandingkan dengan Tanzil Uthmani 1.1 |
| Hadis/zikir non-Quran | 48 | 3 | Karakter rusak/tersembunyi, presentation forms, dan tanda khusus mushaf |
| Total | 188 | 12 | Tidak ditemukan ketidaksesuaian dalam pemeriksaan tersebut |

Pencocokan Quran mencakup petikan doa, surah lengkap, basmalah, serta
bacaan beberapa surah. Batas rujukan mengikuti ayat sebenarnya, termasuk
alias quran-dua-21-85 yang berisi 21:85–86 dan duas-422 yang berisi 3:191–194.
Tanda editorial ... memisahkan bagian yang tidak dikutip. Perbandingan
mengabaikan hanya spasi dan U+0640 TATWEEL; tidak menyamakan hamzah,
alif, ya, harakat atau tanda waqaf. Sidik teks mentah tetap mendeteksi
perubahan tatweel maupun spasi.

Tidak ada teks Arab atau status publikasi yang diubah pada tahap ini.
Tidak ditemukannya karakter rusak bukan pembuktian bahwa seluruh lafaz
hadis, harakatnya, dan derajat riwayat telah diverifikasi ulang.
Pencocokan lafaz lanjutan dicatat terpisah di
[laporan hadis](arabic-hadith-review-2026-10-16.md).
Tahap ini juga bukan penilaian sanad baru atau sertifikasi ulama.

## Kasus Ayat Kursi

Bentuk ئَُودُهُۥ dalam korpus sesuai dengan rujukan Utsmani setelah
mengabaikan tatweel: يَـُٔودُهُۥ. Hamzah terpisah di sini bukan bukti
kesalahan salin. Quran.com 2:255 juga menampilkan bentuk tersebut.
Menggantinya menjadi يَؤُودُهُ akan mengubah sistem penulisan yang dipilih
pengguna. Jika bentuknya tidak terbaca baik di suatu perangkat, periksa
shaping/dukungan font dengan teks asli tetap utuh.

Rujukan:
- [Tanzil: Uthmani dan encoding Mushaf Madinah](https://tanzil.net/docs/Uthmani)
- [Tanzil: jenis teks Utsmani dan Imlai](https://tanzil.net/docs/Quran_Text_Types)
- [Quran.com: Al-Baqarah 2:255](https://quran.com/2/255)
- [Sumber unduhan Tanzil](https://tanzil.net/download/)

## Pemeriksaan berikutnya

Jalankan dari akar repositori:

~~~text
python scripts/audit-arabic.py
python scripts/audit-arabic.py --quran-xml /path/to/quran-tanzil.xml
python scripts/audit-arabic.py --quran-xml /path/to/quran-tanzil.xml --snapshot /path/to/current-doa-entries.json
python tests/arabic-audit.py
~~~

Mode pertama memeriksa 188 seed terbit terhadap sidik hasil audit, bukan
mengulangi pencocokan Quran. Mode XML mencocokkan ulang kata dengan sumber;
sidik SHA-256 XML harus sesuai manifest. Snapshot adalah array JSON
entri doa_entries berisi id, arab, dan status; mode ini memeriksa seluruh
200 entri termasuk draf. Ekspor snapshot hanya melalui akses admin yang sah;
jangan menyimpan kredensial dalam berkas atau repositori.

data/arabic-audit-manifest.json menyimpan sidik teks, klasifikasi, dan batas
rujukan. Jika sumber atau entri berubah, periksa perbedaannya dan bukti sumber
sebelum memperbarui sidik. Jangan sekadar mengganti sidik agar pemeriksaan lulus.
Skrip ini hanya membaca: tidak menulis database, menormalkan lafaz, atau
menerbitkan draf.

Koreksi klasifikasi daftar audit: duas-473 adalah petikan Quran 7:126
(draf alias), sehingga jumlah akhir 149 entri Quran dan 51 entri non-Quran.
Lafaz tidak berubah. Petikan ini juga lulus perbandingan kanonik.
