# Pembaruan korpus dan pengalaman membaca — 5 November 2026

Permintaan pengguna: hilangkan label derajat khusus Quran, lengkapi transliterasi
dua bahasa dan panduan penyesuaian, koreksi ya yang salah di database, tambahkan
jeda bantu baca, serta perbaiki tindakan dan preferensi kartu hasil pencarian.

## Hasil telaah database

Seluruh 491 baris diperiksa, termasuk 95 draf. Pembaruan menyentuh 399 baris
dengan pemeriksaan `id`, `legacy_id`, dan `updated_at` sebelum penulisan. Simulasi
transaksi di-rollback terlebih dahulu; transaksi sebenarnya dan pembacaan balik
memastikan semua field yang direncanakan cocok serta field lain tidak berubah.
Status tetap 396 disetujui dan 95 draf. ID, slug dan jadwal tetap.

- 145 label derajat Quran saja menjadi `-` dalam kedua bahasa. Derajat riwayat
  tentang praktik membaca ayat tetap dibedakan dari asal teks ayat.
- 285 pasangan transliterasi awalnya sama. Pemeriksaan menghasilkan 262 baris
  dengan perbaikan transliterasi: penyelarasan konvensi serta penulisan ulang
  22 transliterasi dengan ejaan lama berdasarkan Arab yang ada. Cakupan 262 juga
  mencakup pasangan tidak identik yang masih menyimpan konvensi bahasa lain.
  Sebanyak 42 pasangan tetap identik secara sah: bunyi/konsonannya tidak memerlukan
  bentuk yang berbeda dalam pedoman ID dan EN. Kesamaan bukan bukti kesalahan.
- 26 baris non-Quran mendapat koreksi `ى` menjadi `ي` pada kata yang telah
  diperiksa, termasuk `حَيّ`, `شَيْء`, `إِنِّي`, `لِي`, dan `عَلَيَّ`.
  Jumlah karakter, semua harakat, dan lafaz lain tetap. Empat temuan tambahan
  berasal dari draf kompilasi EQuran; statusnya tetap draf. Nama kompilasi
  “EQuran” bukan bukti bahwa lafaznya ayat Quran.
- Tidak ada Arab Quran yang diubah. Bentuk Utsmani seperti `أَهْلِى` pada
  Taha 20:29 tetap sesuai teks sumber. `على` tanpa tasydid dan alif maqsura
  sebenarnya tidak boleh diubah menjadi ya.

Ledger terbaru: `data/reader-review-2026-11-05.json`, dengan 491 keputusan,
field yang berubah, fingerprint Arab sebelum/sesudah, serta 26 koreksi lengkap.
Ledger telaah sebelumnya tetap sebagai catatan historis. Koreksi ejaan memiliki
catatan ID/EN di sumber yang membedakannya dari tipografi situs rujukan.
Ini telaah editorial berbantuan AI, bukan penelitian sanad baru atau pengesahan ulama.

## Aturan pemeliharaan korpus

1. Gunakan `-` pada kedua field derajat untuk teks Quran tanpa penilaian riwayat.
   Komponen `SourceGrade` harus mengembalikan `null` untuk kosong, whitespace,
   null, undefined, `-`, dan dua label lama. Jangan bungkusnya dalam badge kosong.
   Gerbang publikasi masih meminta isian derajat; `-` dipilih untuk mewakili tidak berlaku.
2. Ikuti konvensi korpus: ID `sy/ż/ṡ/‘/’`, EN `sh/dh/th/ʿ/ʾ`, dengan vokal
   panjang dan konsonan bertitik konsisten. Jangan mengubah `ṣ` menjadi `sh` atau
   `ḍ` menjadi `dh` karena ejaan sumber lama memakai digraf yang ambigu. Baca
   kembali Arab untuk bentuk lama seperti `ashlih`, `fadh-dholanii`, atau
   `bathon`; penggantian string saja tidak cukup. Perbedaan bahasa tidak boleh
   dibuat dengan variasi tanda baca semata. Acuan sebelumnya:
   [pedoman Hisn 27](dhikr-hisn-27-2026-11-05.md).
3. Koreksi Arab wajib mengklasifikasikan **teks yang dikutip**, menyimpan bukti
   sebelum/sesudah, dan meninjau ulang manifest anotasi yang memakai teks persis.
   Jangan menyamakan masalah glyph font dengan kesalahan karakter database.
   Tidak ada normalisasi pencarian pada teks yang disimpan atau ditampilkan.

## Panduan penyesuaian dan jeda

`data/prayer-adaptations.json` kini memuat 53 anotasi; 31 bagian yang dapat
disesuaikan memiliki petunjuk praktis dan contoh Arab + transliterasi ID/EN.
Contoh merupakan penyesuaian tata bahasa yang diberi label terpisah dari riwayat.
Jelaskan siapa yang dituju, apakah contoh mengganti satu bagian atau permohonan
pendek tersendiri, serta keselarasan kata ganti yang lain. Akhiran yang menyapa
Allah tidak diubah mengikuti gender orang yang didoakan. Berikan pilihan
berdoa dalam bahasa yang dipahami untuk nama atau bentuk yang tidak dicontohkan.
Jangan menyediakan penggantian nama/dhamir otomatis tanpa telaah.

Sebelas anotasi konteks baru mencakup Hārūn/keluarga/saudara, Ismail dan Ishaq,
Mekah, bentuk dua orang dalam doa Ibrahim–Ismail, kondisi Zakaria, Fir‘aun,
karunia Yusuf, serta kekhususan kerajaan Sulaiman. Ayat tetap utuh; panduan
memisahkan doa pribadi dari kutipan Quran. Lihat sumber yang dicantumkan pada
setiap anotasi, antara lain [Taha 20:29–32](https://quran.com/20/29-32),
[Ibrahim 14:39](https://quran.com/14/39), [Al-Baqarah 2:127–129](https://quran.com/2/127-129),
[Maryam 19:4–5](https://quran.com/19/4-5), [At-Tahrim 66:11](https://quran.com/66/11),
dan [Yusuf 12:101](https://quran.com/12/101).

`data/prayer-pauses.json` menyimpan 18 teks panjang dengan batas frasa yang
ditelaah (15 disetujui, tiga tetap draf). Bacaan panjang lain telah memiliki
tanda baca atau merupakan Quran. Batas ditentukan dari makna dan susunan
permohonan, bukan dipotong otomatis setiap N kata. Pada frontend, `؛` merupakan
penanda editorial opsional; tidak dimasukkan ke database atau salinan doa.
Tidak menambah tanda jeda buatan ke Quran, yang tetap memakai tanda sumber
dan penomoran ayat yang sudah ditelaah. Semua offset harus berada di antara
kata. Perubahan Arab menonaktifkan manifest lama sampai ditelaah ulang.

## Perilaku antarmuka yang harus dipertahankan

- `PrayerActions`: tautan Baca doa/Read prayer dan ikon salin tautan,
  bagikan tautan, serta dialog salin Arab saja / Arab+transliterasi / Arab+arti.
  Deep link memakai slug dan bahasa aktif. Salinan berasal dari field korpus,
  tidak memuat anotasi, contoh pribadi atau penanda jeda editorial.
- Web Share dipakai bila tersedia. Jika tidak tersedia, salin tautan; jika izin
  clipboard ditolak, tampilkan teks yang bisa dipilih manual. Jangan menyatakan
  berhasil sebelum operasi berhasil. Dialog harus dapat ditutup dengan Escape
  dan mengembalikan fokus ke pemicu. Semua ikon punya label aksesibel.
- Sembunyikan situasi ketika sama dengan judul dalam bahasa aktif setelah
  mengabaikan satu titik penutup dan spasi tepi. Jangan memakai pencocokan samar.
- Koreksi arahan pengguna: bagian opsional pada hasil beranda memakai accordion,
  bukan scroll internal. Checklist mengatur terbuka/tertutup, dan judul bagian
  tetap terlihat serta dapat diklik untuk mengubah preferensi yang sama.
- Empat opsi tampil default aktif: transliterasi, arti, sumber, kapan dibaca.
  Simpan hanya empat boolean pada `doa-ai-home-reading-v1` di localStorage,
  dengan fallback memori. Kunci sama untuk ID/EN. Jangan menyimpan situasi
  pribadi, hasil, atau urutannya ke storage/URL; provider beranda tetap pemiliknya.

## Verifikasi dan regresi

`npm test`, audit Arab, dan tes audit Arab wajib lulus. Tes baru mencakup tidak
adanya badge kosong, contoh bilingual, validasi preferensi, gerbang teks persis
untuk jeda, batas antarkata, serta penggabungan anotasi yang mempertahankan teks.
Build produksi dan lint dijalankan; lint hanya memiliki peringatan lama tentang
import `getCorpusTayang` yang tidak dipakai di tes.

Browser Chrome pada lebar 390 dan 1440 memeriksa scroll internal, empat opsi,
persistensi setelah reload dan pergantian bahasa, urutan hasil tanpa pencarian
ulang, storage ditolak, tiga pilihan salin, deep link, Web Share, clipboard
ditolak, Escape/fokus, anotasi ID/EN, derajat Quran dan kesamaan Arab DOM.
Clipboard Windows mengubah newline menjadi CRLF; perbandingan menoleransi
perbedaan newline OS saja. Jalankan pula regresi progres dzikir sebelum deploy.

Untuk telaah berikutnya, buat ledger lanjutan dan pertahankan bukti lama.
Snapshot cadangan database lokal bukan seed untuk impor tanpa pemeriksaan ulang.

Koreksi interaksi dan panduan publik berikutnya dicatat pada
[panduan accordion dan transliterasi](reader-accordion-and-transliteration-2026-11-05.md).
