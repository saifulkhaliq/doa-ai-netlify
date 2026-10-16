# Tahap 6: delapan bacaan harian dan kesesuaian konteks

Telaah berbantuan AI atas delapan rekaman langsung dari database, dibandingkan
dengan teks riwayat dalam kitab rujukan yang ditampilkan Sunnah.com. Cakupan:
lafaz, nomor sumber, label derajat yang tersedia, dua transliterasi, dua arti,
konteks dan metadata pencarian. Ini bukan penelitian seluruh jalur sanad baru.

| Entri | Rujukan yang dibaca | Hasil |
| --- | --- | --- |
| doa-bangun-tidur | [Bukhari 6312](https://sunnah.com/bukhari:6312) | Lafaz, arti dan transliterasi dipertahankan; konteks bangun tidur sesuai. |
| doa-kecemasan | [Bukhari 6369](https://sunnah.com/bukhari:6369) | Lafaz dan dua arti sesuai. Situasi/tag meliputi utang, ketidakberdayaan, kemalasan, kekikiran dan tekanan orang lain yang memang disebut riwayat. |
| doa-keluar-rumah | [Abu Dawud 5095](https://sunnah.com/abudawud:5095) | Lafaz dan konteks sesuai; label sahih al-Albani dipertahankan. |
| doa-kesembuhan | [Bukhari 5743](https://sunnah.com/bukhari:5743) | Transliterasi Inggris `isyfihi` menjadi `ishfihi`. Ejaan Indonesia tetap `isyfihi`. Lafaz mendoakan pasien orang ketiga; tidak diubah menjadi doa untuk diri sendiri. |
| doa-menuntut-ilmu | [Ibnu Majah 925](https://sunnah.com/ibnmajah:925) | Label sahih Darussalam, lafaz, arti dan transliterasi dipertahankan. Situasi/tag mencakup ilmu, rezeki, amal dan sesudah Subuh; tidak menjadikan doa ini ritual khusus ujian. |
| doa-sebelum-tidur | [Bukhari 6324](https://sunnah.com/bukhari:6324) | Bentuk dengan Allahumma sesuai nomor ini; tidak dicampur dengan bentuk sebelum tidur pada 6312 yang tidak memuat kata tersebut. |
| duas-562 | [Bukhari 5671](https://sunnah.com/bukhari:5671) | Arti bersyarat hidup/wafat diselaraskan dengan lafaz. Frasa Engkau mengetahui/You know yang sebelumnya disisipkan tidak tertulis dalam matan ini; penyerahan pilihan tetap dijelaskan dalam konteks. Tag haji/umrah/tawaf dihapus karena bukan konteks khusus riwayat. |
| duas-585 | [Abu Dawud 2598](https://sunnah.com/abudawud:2598) | Dua arti dibuat lebih alami. Khalifah dijelaskan sebagai penjagaan keluarga yang ditinggal; melipat bumi diungkapkan secara maknawi sebagai memendekkan jarak tempuh. Label hasan sahih al-Albani tetap. Tag Safa/haji/umrah dibersihkan; tetap boleh relevan bagi perjalanan untuk haji tanpa menjadi ritual khusus. |

Untuk lima riwayat Bukhari dalam kelompok ini, status sahih mengikuti kitabnya;
dua riwayat Abu Dawud dan satu riwayat Ibnu Majah memakai penilai yang dicatat
di atas.

Perubahan arti merupakan redaksi editorial DOA-AI berdasarkan lafaz, bukan
salinan terjemahan baru dari situs impor. Tidak ada perubahan teks Arab,
transliterasi Indonesia, jadwal, jumlah pengulangan, status atau jenis materi.
Delapan rekaman tetap tayang; tidak ada draf tambahan diterbitkan. Catatan dan
bukti telaah lama dipertahankan, lalu hasil tahap ini ditambahkan dengan tanggal
dan identitas **Codex — telaah berbantuan AI**.

## Penyimpanan dan validasi

Transaksi delapan pembaruan memeriksa `updated_at` tiap rekaman dan membatalkan
seluruhnya jika ada perubahan bersamaan. Hasil dibaca ulang dan dibandingkan
dengan usulan yang telah ditelaah. Seed aplikasi diselaraskan pada data/corpus.json
dan data/curated/hadith-04.json. Uji inti, lint dan build produksi dijalankan.

Snapshot tetap 200 entri: 188 tayang, 12 draf (10 alias dan dua riwayat ditahan).
Tahap berikutnya perlu menelaah bacaan hadis lain per kelompok; hasil delapan
entri ini tidak mewakili verifikasi ulang menyeluruh atas 200 entri.
