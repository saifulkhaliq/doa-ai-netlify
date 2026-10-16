# Telaah tahap 3: penilaian riwayat dan teks kanonik

Tahap ini menindaklanjuti 66 draf pada 16 Oktober 2026. Hasil: lima entri diterbitkan, satu entri dijadikan alias tambahan, dua entri riwayat tetap ditahan, dan 50 materi tadabur/tilawah tetap tersimpan terpisah dari pencarian doa. Jumlah akhir 200 entri: 139 tayang, 61 draf. Tidak ada penghapusan.

## Dasar keputusan editorial

Keputusan sebelumnya yang menahan semua riwayat berbeda penilaian terlalu menyamaratakan persoalan. Publikasi dapat mengikuti penilaian sahih atau hasan yang jelas penilai, kitab, dan lafaznya, dengan mencatat penilaian pembanding. Ini keputusan editorial per entri, bukan pengesahan hadis oleh AI, klaim ijmak, atau perubahan gerbang teknis menjadi persetujuan otomatis.

Penilaian atas satu jalur tidak disamakan dengan semua jalur; hasan li-ghairihi tidak diubah menjadi sahih; penilaian lama seorang ulama tidak diperlakukan sebagai penilaian terakhir ketika sumber mencatat revisinya. Status terverifikasi menyatakan pemeriksaan isi dan atribusi sumber. Telaah tetap diberi identitas **Codex — telaah berbantuan AI**.

## Lima publikasi

- `duas-158`: tambahan doa sesudah wudu. Penilaian sahih al-Albani dalam *Tamam al-Minnah* hlm. 96 dan *Sahih at-Tirmidzi* 55 dicatat [Dorar](https://dorar.net/hadith/sharh/68365). [At-Tirmidzi 55](https://sunnah.com/tirmidhi:55) memuat catatan persoalan sanad dan label daif Darussalam; keduanya tetap ditampilkan. Keutamaan delapan pintu surga tidak dinisbatkan kepada tambahan pendek itu saja. Tag haji, umrah, dan Mina yang tidak relevan dibuang.
- `dzikir-pagi-16` dan `dzikir-petang-17`: persaksian tauhid. Publikasi dan hitungan empat kali mengikuti [fatwa resmi Ibnu Baz 9399](https://binbaz.org.sa/fatwas/9399/دعاء-الصباح-والمساء-للعتق-من-النار), dengan penilaian daif al-Albani atas jalur Abu Dawud 5069 tetap dicatat. [Situs penulis Hisn 80](https://binwahaf.com/ar/audio-book-lesson/1120/) mengonfirmasi lafaz `waḥdaka`, varian petang, dan rujukan *Tuhfat al-Akhyar*. Salah `waḥdahu` pada teks pagi dikoreksi beserta kedua transliterasi.
- `dzikir-pagi-17` dan `dzikir-petang-18`: pengakuan nikmat. Penilaian hasan Ibnu Baz dalam *Tuhfat al-Akhyar* dicatat dengan [rujukan penulis Hisn 81](https://binwahaf.com/ar/audio-book-lesson/1121/). Lafaz yang mencakup makhluk lain mengikuti kompilasi tersebut; tidak dianggap lafaz persis semua edisi Abu Dawud 5073. Penilaian daif al-Albani tetap jelas. Arti Indonesia dibersihkan dari tambahan penjelas yang tidak tertulis dalam Arab.

## Duplikasi dan dua entri yang tetap ditahan

`duas-375` memakai lafaz tahlil yang sama dengan `dzikir-pagi-20`. Entri asal dipertahankan sebagai alias; konteks Arafah, tag pencarian dan bukti dipindahkan ke entri kanonik. [At-Tirmidzi 3585](https://sunnah.com/tirmidhi:3585) mencatat hasan gharib, label edisi Darussalam daif, dan [Dorar](https://dorar.net/h/kC5Kkeav) mencatat hasan li-ghairihi al-Albani dalam *Hidayat al-Ruwat* 2531. Penilaian itu tidak disamakan dengan kesahihan satu sanad. Hitungan sekali pagi–petang tetap berdasar Abu Dawud 5077 dan tidak menjadi hitungan khusus Arafah.

`dzikir-pagi-18` dan `dzikir-petang-20` tetap ditahan dari jadwal. Rujukan penghasanan diperjelas menjadi Syuaib dan Abdulqadir al-Arnauth dalam tahkik *Zad al-Maad* 2/273, sebagaimana catatan Hisn 89. [Ma‘ani al-Adzkar, hlm. 87](https://files.zadapps.info/almunajjid.com/attachment/books/maany-azkar-munajjid.pdf) mencatat bahwa penghasanan lama al-Albani pada *Sahih al-Jami* 352 kemudian berubah menjadi pelemahan pada *Daif Abi Dawud* dan *al-Silsilah al-Daifah* 5606. Alasan penahanan lebih khusus daripada sekadar ada perbedaan pendapat. Arti `fath` diperbaiki dan kata tambahan `rahmat` dihapus. Keputusan ini tidak menyatakan doa umum dengan makna tersebut terlarang.

## Penempatan dan pemeriksaan struktur

48 teks ayat renungan dicocokkan ulang secara persis dengan Tanzil 1.1. Dua materi tilawah lengkap tetap draf untuk pembaca tilawah tersendiri. Delapan alias lama diperiksa: semua menunjuk langsung ke teks kanonik yang tayang. Tidak ada narasi diubah menjadi permohonan baru atau ritual khusus. Materi ayat renungan tidak dinilai lemah sebagai teks Quran.

Jadwal menjadi 19 pagi dan 19 petang, 25 teks unik, 13 teks bersama. Persaksian masing-masing empat kali; pengakuan nikmat masing-masing sekali. Urutan 34 baris sebelumnya dipertahankan. Label nomor Hisn pada jadwal dibetulkan: nomor segmen URL Sunnah.com tidak selalu sama dengan nomor bacaan kitab, misalnya `/hisn/81` menampilkan Hisn 80.

Pembaruan data memakai pemeriksaan `updated_at` atas sembilan entri dan perbandingan snapshot seluruh jadwal dalam satu transaksi. Seed aplikasi diselaraskan dengan database. Uji inti memeriksa publikasi, pengulangan, salah kata Arab, pencarian wudu/Arafah, penahanan dua bacaan, dan tidak munculnya alias terpisah. Pemeriksaan bahasa, lint, tipe, dan build dilakukan sebelum penggabungan.
