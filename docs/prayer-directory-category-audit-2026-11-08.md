# Audit kategori Daftar Doa — 2026-11-08

## Hasil dan batas telaah

- Cakupan: seluruh **347** doa/dzikir publik non-duplikat yang dikembalikan `getCorpusTayang` saat audit.
- **116** sebelumnya masuk Doa lainnya; setelah telaah **0** masih berada di sana.
- **231** himpunan kategori diperbaiki; **116** himpunan kategori sebelumnya dipertahankan.
- Telaah dibantu AI berdasarkan judul, situasi, arti dan konteks editorial yang sudah diterbitkan. Ini audit pengelompokan tema, bukan penelitian sumber/hadis baru, pengesahan ulama atau perubahan derajat.
- Tidak ada teks Arab, arti, transliterasi, sumber, status publikasi, jadwal/hitungan dzikir atau record database yang diubah.
- Setiap keputusan terikat fingerprint isi di `data/prayer-directory-review-2026-11-08.json`. `node scripts/audit-prayer-directory.cjs` memeriksa kembali korpus publik, bukan daftar ID yang menentukan kelayakan tayang.

## Koreksi penting

- Doa hujan, angin dan guruh ditempatkan pada Hujan, angin & cuaca; pakaian, makanan/jamuan, wudu, kurban, salawat dan pergaulan mendapatkan kategori yang sesuai.
- Tag generik `umum` dan token Inggris impor sebelumnya tidak cukup untuk kategori. Pemetaan yang ditelaah mengatasi ini tanpa mengubah isi korpus.
- Doa memulai salat malam tidak lagi disamakan dengan doa sebelum tidur; doa kebaikan petang juga tidak otomatis masuk kategori tidur.
- Doa perlindungan dari kecemasan tidak dimasukkan ke Belajar & bekerja hanya karena tag pekerjaan; permohonan Musa tentang kebutuhan tidak diklaim sebagai doa khusus mendapat pekerjaan.
- Bacaan selepas salat dan qunut ditempatkan pada Salat, azan & masjid sesuai konteks yang sudah diterbitkan.
- Riwayat tentang Zakaria, Sulaiman, Khandaq, Uhud, Mudhar, Daus, Umar dan nama/referen historis lain diberi kategori kisah/riwayat yang sesuai. Kategori tematik tambahan tidak mengubahnya menjadi formula umum yang nama-namanya otomatis diganti.
- Doa syukur yang juga menyebut kedua orang tua tetap dapat ditemukan di Orang tua; satu bacaan boleh berada di beberapa tema. Jumlah kategori induk menghitung doa unik.

## Keputusan per entri

Kolom sebelum memakai ID kategori lama untuk jejak audit. Kolom sesudah memakai label ID; semua mempunyai padanan EN dan jejak tiga tingkat dalam taksonomi bersama.

| ID entri | Judul | Kategori sebelum | Kategori setelah telaah |
| --- | --- | --- | --- |
| doa-menuntut-ilmu | Doa memohon ilmu yang bermanfaat | morning, learning, provision, deeds | Pagi, Belajar & bekerja, Rezeki & kecukupan, Kebaikan & akhlak |
| doa-kecemasan | Doa memohon perlindungan dari kecemasan dan kesedihan | learning, provision, anxiety | Cemas & sedih, Rezeki & kecukupan, Keselamatan & pertolongan |
| doa-kesembuhan | Doa memohon kesembuhan | health | Sakit & kesehatan, Keluarga |
| doa-sebelum-tidur | Doa sebelum tidur | sleep | Tidur & terbangun |
| doa-bangun-tidur | Doa bangun tidur | morning, sleep | Tidur & terbangun, Syukur & pujian |
| doa-keluar-rumah | Doa keluar rumah | travel | Masuk & keluar rumah, Sabar & tawakal, Keselamatan & pertolongan |
| duas-513 | Memohon pemaafan pada Lailatulqadar | ramadan, forgiveness | Puasa & Ramadan, Tobat & ampunan |
| duas-251 | Dzikir sebelum tidur | sleep | Tidur & terbangun |
| duas-562 | Menyerahkan hidup dan wafat kepada Allah | anxiety | Kehilangan & kematian, Sabar & tawakal, Cemas & sedih |
| duas-297 | Doa untuk yang hidup dan yang wafat | forgiveness, anxiety, loss | Kehilangan & kematian, Tobat & ampunan, Sesama & kaum beriman |
| duas-378 | Menyebut nama Allah saat menyembelih kurban | other | Hari raya & kurban, Syukur & pujian |
| duas-206 | Memohon ketakwaan, keridaan, dan keindahan iman | provision, salah, guidance, patience | Salat, azan & masjid, Iman & petunjuk, Kebaikan & akhlak, Sabar & tawakal |
| duas-536 | Memohon amal baik dan cinta Allah | forgiveness, patience, deeds | Cinta Allah & ketaatan, Kebaikan & akhlak |
| duas-539 | Permohonan saat memulai salat malam | sleep | Salat, azan & masjid, Tobat & ampunan, Keselamatan & pertolongan |
| duas-467 | Memohon ampunan dan akhir hidup yang baik | forgiveness, guidance, hereafter | Tobat & ampunan, Iman & petunjuk, Akhirat & surga |
| duas-164 | Ketika memasuki masjid | salah, protection | Salat, azan & masjid, Keselamatan & pertolongan |
| duas-585 | Perjalanan: perlindungan bagi diri dan keluarga | travel, patience, protection | Perjalanan & kendaraan, Keluarga, Keselamatan & pertolongan |
| duas-170 | Istiftah: memohon penyucian dosa | salah, forgiveness | Salat, azan & masjid, Tobat & ampunan |
| duas-349 | Doa memulai perjalanan | travel | Perjalanan & kendaraan |
| duas-445 | Mendoakan orang yang akan bepergian | travel, protection | Perjalanan & kendaraan, Keselamatan & pertolongan |
| duas-172 | Istiftah: penyerahan diri dan akhlak yang baik | salah, guidance, deeds | Salat, azan & masjid, Iman & petunjuk, Kebaikan & akhlak |
| duas-361 | Tambahan doa saat pulang dari perjalanan | travel, gratitude | Perjalanan & kendaraan, Syukur & pujian |
| duas-154 | Sebelum masuk toilet | protection | Kebersihan & toilet, Keselamatan & pertolongan |
| duas-166 | Jawaban atas ajakan dalam azan | salah | Salat, azan & masjid |
| quran-dua-2-285 | Memohon ampun kepada Allah | forgiveness | Tobat & ampunan |
| quran-dua-2-250 | Kesabaran dan keteguhan saat menghadapi musuh | patience | Sabar & tawakal, Keselamatan & pertolongan, Kisah dalam Al-Quran |
| quran-dua-5-83-84 | Iman dan menjadi saksi kebenaran | guidance | Iman & petunjuk |
| quran-dua-1-1-7 | Memohon jalan yang lurus | guidance | Iman & petunjuk |
| quran-dua-18-10 | Rahmat dan petunjuk saat terdesak | guidance | Iman & petunjuk |
| quran-dua-28-24 | Memohon kebaikan dalam kebutuhan | learning, provision, deeds | Rezeki & kecukupan |
| quran-dua-37-100 | Memohon anak yang saleh | children | Anak & keturunan |
| quran-dua-17-24 | Kasih sayang bagi kedua orang tua | parents | Orang tua |
| quran-dua-2-286 | Memohon keringanan dan ampunan | forgiveness | Tobat & ampunan |
| quran-dua-2-201 | Kebaikan dunia dan akhirat | protection, deeds, hereafter | Keselamatan & pertolongan, Kebaikan & akhlak, Akhirat & surga |
| quran-dua-2-127-128 | Penerimaan amal dan ketundukan kepada Allah | forgiveness, children, deeds | Kebaikan & akhlak, Anak & keturunan, Kisah dalam Al-Quran |
| quran-dua-23-97-98 | Perlindungan dari godaan setan | protection | Keselamatan & pertolongan |
| quran-dua-46-15 | Syukur, amal saleh, dan kebaikan keturunan | gratitude, parents, children | Syukur & pujian, Orang tua, Anak & keturunan, Kebaikan & akhlak |
| quran-dua-7-23 | Mengakui dosa dan memohon rahmat | forgiveness | Tobat & ampunan |
| quran-dua-40-7-9 | Ampunan dan surga bagi kaum beriman | forgiveness, community, hereafter | Tobat & ampunan, Sesama & kaum beriman, Akhirat & surga |
| quran-dua-59-10 | Ampunan dan hati yang bebas kedengkian | forgiveness, community | Tobat & ampunan, Sesama & kaum beriman |
| quran-dua-3-16 | Ampunan dan perlindungan dari neraka | forgiveness, guidance, hereafter | Tobat & ampunan, Iman & petunjuk, Akhirat & surga |
| quran-dua-3-8-9 | Keteguhan hati setelah mendapat hidayah | guidance | Iman & petunjuk |
| quran-dua-38-41-44 | Keluhan Ayyub kepada Allah dalam penderitaan | health | Sakit & kesehatan |
| quran-dua-27-19 | Syukur dan amal yang diridhai | gratitude, parents, deeds | Syukur & pujian, Orang tua, Kebaikan & akhlak, Kisah dalam Al-Quran |
| quran-dua-10-85-86 | Perlindungan dari penindasan | protection, community | Keselamatan & pertolongan, Sesama & kaum beriman |
| quran-dua-3-191-194 | Tadabbur, ampunan, dan keselamatan akhirat | forgiveness, guidance, hereafter | Tobat & ampunan, Iman & petunjuk, Akhirat & surga |
| quran-dua-14-37-38 | Doa Ibrahim bagi keluarga di Makkah | provision, salah | Keluarga, Rezeki & kecukupan, Salat, azan & masjid, Kisah dalam Al-Quran |
| quran-dua-25-74 | Keluarga yang menyejukkan hati | children | Anak & keturunan |
| quran-dua-66-8 | Cahaya dan ampunan pada hari akhir | forgiveness, hereafter | Tobat & ampunan, Akhirat & surga |
| quran-dua-20-25-28 | Kelapangan hati dan kejelasan bicara | learning, anxiety | Kesulitan & keputusan, Belajar & bekerja, Cemas & sedih |
| quran-dua-7-89 | Keputusan yang benar dalam perselisihan | community | Sesama & kaum beriman |
| quran-dua-60-4-5 | Tawakal dan perlindungan dari fitnah | forgiveness, patience | Tobat & ampunan, Sabar & tawakal |
| quran-dua-28-21 | Perlindungan dari orang zalim | anxiety, protection | Keselamatan & pertolongan, Sesama & kaum beriman |
| quran-dua-14-40-41 | Istiqamah salat dan ampunan keluarga | salah, forgiveness, parents | Salat, azan & masjid, Orang tua, Keluarga, Tobat & ampunan |
| quran-dua-23-118 | Memohon ampunan dan rahmat | forgiveness | Tobat & ampunan |
| quran-dua-20-114 | Memohon tambahan ilmu | learning | Belajar & bekerja |
| quran-dua-25-65-66 | Keselamatan dari azab neraka | protection, hereafter | Keselamatan & pertolongan, Akhirat & surga |
| quran-dua-21-87 | Doa Yunus: tauhid dan pengakuan salah | forgiveness | Tobat & ampunan, Iman & petunjuk |
| quran-dua-28-22 | Petunjuk menuju jalan yang benar | travel, guidance | Iman & petunjuk, Kesulitan & keputusan, Kisah dalam Al-Quran |
| quran-dua-7-126 | Kesabaran dan wafat dalam keislaman | guidance, patience, hereafter | Iman & petunjuk, Sabar & tawakal, Akhirat & surga |
| quran-dua-12-67 | Bertawakal sambil berikhtiar | travel, patience | Sabar & tawakal, Keluarga, Kisah dalam Al-Quran |
| quran-dua-3-52-53 | Kesaksian iman dan mengikuti rasul | guidance | Iman & petunjuk |
| quran-dua-21-112 | Memohon keputusan yang adil | community | Sesama & kaum beriman |
| quran-dua-3-38 | Memohon keturunan yang baik | children | Anak & keturunan |
| quran-dua-21-89 | Memohon keturunan dengan tawakal | patience, children | Sabar & tawakal, Anak & keturunan |
| quran-dua-5-118 | Menyerahkan keputusan kepada Allah | patience | Kisah dalam Al-Quran |
| quran-dua-17-80 | Memohon jalan masuk dan keluar yang benar | protection | Kesulitan & keputusan, Iman & petunjuk |
| quran-dua-5-25 | Memohon pemisahan dari pembangkangan | protection | Kisah dalam Al-Quran |
| quran-dua-28-17 | Tekad menjauhi bantuan kepada kejahatan | forgiveness | Kebaikan & akhlak, Kisah dalam Al-Quran |
| quran-dua-28-16 | Mengakui kesalahan dan memohon ampun | forgiveness | Tobat & ampunan |
| quran-dua-27-15 | Bersyukur atas ilmu dan karunia Allah | learning, gratitude | Belajar & bekerja, Syukur & pujian, Kisah dalam Al-Quran |
| quran-dua-12-18 | Bersabar dan memohon pertolongan Allah | anxiety, patience, protection | Cemas & sedih, Sabar & tawakal, Keselamatan & pertolongan |
| quran-dua-11-41 | Dengan nama Allah saat berlayar | travel | Perjalanan & kendaraan |
| quran-dua-11-88 | Mengakui pertolongan Allah dalam usaha | patience, protection | Cinta Allah & ketaatan, Sabar & tawakal |
| quran-dua-19-4-5 | Harapan Zakaria akan keturunan | children | Anak & keturunan, Kisah dalam Al-Quran |
| quran-dua-11-47 | Memohon ampun atas permintaan tanpa ilmu | learning, forgiveness | Tobat & ampunan, Belajar & bekerja, Kisah dalam Al-Quran |
| quran-dua-5-114 | Doa Isa memohon rezeki dari Allah | provision | Rezeki & kecukupan, Kisah dalam Al-Quran |
| quran-dua-27-40 | Mengakui karunia sebagai ujian syukur | gratitude | Syukur & pujian, Kisah dalam Al-Quran |
| quran-dua-26-169 | Keselamatan keluarga dari perbuatan buruk | protection | Keluarga, Keselamatan & pertolongan, Kisah dalam Al-Quran |
| quran-dua-29-30 | Pertolongan menghadapi kerusakan | protection | Keselamatan & pertolongan, Kisah dalam Al-Quran |
| quran-dua-12-86 | Mengadukan kesedihan kepada Allah | anxiety, loss | Cemas & sedih, Kehilangan & kematian |
| quran-dua-11-56 | Bertawakal kepada Allah | patience | Sabar & tawakal |
| quran-dua-14-35-38 | Keamanan dan keteguhan tauhid keluarga | provision, guidance | Keluarga, Iman & petunjuk, Keselamatan & pertolongan, Kisah dalam Al-Quran |
| quran-dua-26-78-85 | Hikmah, nama baik, dan surga | hereafter | Akhirat & surga, Iman & petunjuk, Kisah dalam Al-Quran |
| quran-dua-20-29-32 | Memohon pendamping dalam tugas | learning | Kisah dalam Al-Quran, Belajar & bekerja |
| quran-dua-7-151 | Ampunan dan rahmat bagi diri dan saudara | forgiveness, community | Tobat & ampunan, Keluarga, Kisah dalam Al-Quran |
| quran-dua-2-127-129 | Doa Ibrahim dan Ismail di Baitullah | forgiveness, children, deeds | Kisah dalam Al-Quran, Kebaikan & akhlak, Anak & keturunan |
| quran-dua-19-7-15 | Permohonan tanda Nabi Zakaria | other | Kisah dalam Al-Quran |
| quran-dua-12-101 | Memohon akhir hidup dalam keislaman | gratitude, hereafter | Akhirat & surga, Syukur & pujian, Kisah dalam Al-Quran |
| quran-dua-54-10 | Memohon pertolongan saat tak berdaya | protection | Keselamatan & pertolongan |
| quran-dua-71-28 | Ampunan bagi keluarga dan kaum beriman | forgiveness, parents, community | Tobat & ampunan, Orang tua, Keluarga, Sesama & kaum beriman, Kisah dalam Al-Quran |
| quran-dua-21-83 | Memohon rahmat ketika sakit | health | Sakit & kesehatan |
| quran-dua-7-155-156 | Ampunan, rahmat, dan kebaikan dua kehidupan | forgiveness, hereafter | Tobat & ampunan, Akhirat & surga |
| quran-dua-2-126 | Keamanan negeri dan rezeki penduduk | provision | Rezeki & kecukupan, Sesama & kaum beriman, Kisah dalam Al-Quran |
| quran-dua-23-28-29 | Syukur atas keselamatan dan tempat yang berkah | protection | Perjalanan & kendaraan, Syukur & pujian, Kisah dalam Al-Quran |
| quran-dua-26-87-89 | Keselamatan pada hari kebangkitan | hereafter | Akhirat & surga |
| quran-dua-6-79 | Menghadapkan diri kepada Pencipta | guidance, deeds | Iman & petunjuk, Cinta Allah & ketaatan, Kisah dalam Al-Quran |
| quran-dua-2-155-156 | Menghadapi musibah dengan berserah diri | patience, loss | Sabar & tawakal, Kehilangan & kematian |
| quran-dua-7-54 | Memuji Allah Tuhan semesta alam | gratitude, guidance | Syukur & pujian, Iman & petunjuk |
| quran-dua-66-11 | Rumah di surga dan keselamatan dari kezaliman | guidance, protection, community, hereafter | Kisah dalam Al-Quran, Akhirat & surga, Keselamatan & pertolongan |
| quran-dua-18-24 | Memohon arah yang lebih tepat | guidance | Iman & petunjuk |
| quran-dua-26-80 | Mengakui Allah sebagai penyembuh | guidance, health | Iman & petunjuk, Sakit & kesehatan |
| quran-dua-3-26-27 | Mengakui kekuasaan dan rezeki Allah | provision, patience | Rezeki & kecukupan, Sabar & tawakal |
| quran-dua-7-43 | Bersyukur atas petunjuk Allah | gratitude, guidance | Syukur & pujian, Iman & petunjuk, Kisah dalam Al-Quran |
| quran-dua-2-285-286 | Ampunan, keringanan, dan pertolongan | forgiveness, protection | Tobat & ampunan, Keselamatan & pertolongan |
| quran-dua-6-162 | Menyerahkan ibadah dan hidup kepada Allah | deeds | Cinta Allah & ketaatan |
| quran-dua-43-13-14 | Syukur ketika menaiki kendaraan | travel, gratitude | Perjalanan & kendaraan, Syukur & pujian |
| quran-dua-2-32 | Mengakui keterbatasan ilmu | learning | Belajar & bekerja, Kisah dalam Al-Quran |
| quran-dua-23-93-94 | Perlindungan dari azab bersama orang zalim | protection | Keselamatan & pertolongan |
| dzikir-pagi-8 | Sayyidul Istigfar | morning, evening, forgiveness | Pagi, Petang, Tobat & ampunan |
| dzikir-pagi-16 | Persaksian Tauhid di Waktu Pagi | morning, guidance | Pagi, Iman & petunjuk |
| dzikir-pagi-12 | Bismillah: memohon perlindungan | morning, evening, protection | Pagi, Petang, Keselamatan & pertolongan |
| dzikir-pagi-22 | Perlindungan dengan kalimat Allah | evening, protection | Petang, Keselamatan & pertolongan |
| dzikir-pagi-4 | Surat Al-Falaq | morning, evening, protection | Pagi, Petang, Keselamatan & pertolongan |
| dzikir-petang-6 | Memohon kebaikan malam | evening, gratitude, guidance, protection, deeds | Petang, Syukur & pujian, Iman & petunjuk, Keselamatan & pertolongan, Kebaikan & akhlak |
| dzikir-pagi-15 | Pagi di atas fitrah Islam | morning, guidance | Pagi, Iman & petunjuk |
| dzikir-petang-20 | Doa Memohon Kebaikan Malam | evening, sleep, guidance, anxiety, protection | Petang, Keselamatan & pertolongan |
| dzikir-pagi-2 | Ayat Kursi | morning, evening, guidance, protection | Pagi, Petang, Iman & petunjuk, Keselamatan & pertolongan |
| dzikir-pagi-3 | Surat Al-Ikhlas | morning, evening, guidance | Pagi, Petang, Iman & petunjuk |
| dzikir-pagi-20 | Tahlil dan pujian kepada Allah | morning, evening, gratitude, guidance | Pagi, Petang, Syukur & pujian, Iman & petunjuk |
| dzikir-pagi-26 | Memohon salawat dan salam bagi Nabi | morning, evening | Pagi, Petang, Salawat kepada Nabi |
| dzikir-pagi-14 | Memohon agar seluruh urusan diperbaiki | morning, evening | Pagi, Petang, Sabar & tawakal, Keselamatan & pertolongan |
| dzikir-pagi-24 | Istigfar dan tobat sepanjang hari | morning, forgiveness | Pagi, Tobat & ampunan |
| dzikir-pagi-19 | Allah mencukupi: ikrar tawakal | morning, evening, patience, protection | Pagi, Petang, Sabar & tawakal, Keselamatan & pertolongan |
| dzikir-pagi-21 | Tasbih sebanyak ciptaan-Nya | morning, gratitude | Pagi, Syukur & pujian |
| dzikir-petang-7 | Memasuki petang dengan pertolongan Allah | evening, gratitude, patience, protection | Petang, Syukur & pujian, Sabar & tawakal, Keselamatan & pertolongan |
| dzikir-pagi-10 | Memohon keselamatan dunia dan akhirat | morning, evening, forgiveness, health, protection | Pagi, Petang, Sakit & kesehatan, Keselamatan & pertolongan, Akhirat & surga |
| dzikir-pagi-5 | Surat An-Nas | morning, evening, protection | Pagi, Petang, Keselamatan & pertolongan |
| dzikir-pagi-9 | Memohon kesehatan dan perlindungan | morning, evening, anxiety, health, protection | Pagi, Petang, Sakit & kesehatan, Keselamatan & pertolongan |
| dzikir-petang-18 | Pengakuan Nikmat di Waktu Sore | evening, gratitude, guidance | Petang, Syukur & pujian, Iman & petunjuk |
| dzikir-pagi-6 | Memohon kebaikan hari | morning, gratitude, guidance | Pagi, Syukur & pujian, Iman & petunjuk |
| dzikir-pagi-7 | Memasuki pagi dengan pertolongan Allah | morning, protection | Pagi, Keselamatan & pertolongan |
| dzikir-petang-16 | Petang di atas fitrah Islam | evening, guidance | Petang, Iman & petunjuk |
| dzikir-pagi-23 | Tasbih dan tahmid | morning, evening, gratitude | Pagi, Petang, Syukur & pujian |
| dzikir-pagi-18 | Doa Memasuki Waktu Pagi | morning, protection | Pagi, Keselamatan & pertolongan |
| dzikir-pagi-13 | Rida kepada Allah, Islam, dan Rasul-Nya | morning, evening, gratitude, guidance | Pagi, Petang, Syukur & pujian, Iman & petunjuk |
| dzikir-pagi-17 | Pengakuan Nikmat di Waktu Pagi | morning, gratitude, guidance | Pagi, Syukur & pujian, Iman & petunjuk |
| dzikir-petang-17 | Persaksian di Waktu Sore | evening, guidance | Petang, Iman & petunjuk |
| dzikir-pagi-11 | Perlindungan dari keburukan diri dan setan | morning, evening, protection | Pagi, Petang, Keselamatan & pertolongan |
| equran-doa-16 | Berlindung dari malas, takut, pikun, dan kikir | protection | Keselamatan & pertolongan |
| equran-doa-12 | Syukur ketika mengenakan pakaian | other | Pakaian, Syukur & pujian |
| equran-doa-20 | Hujan yang membawa manfaat | other | Hujan, angin & cuaca |
| equran-doa-13 | Memohon kebaikan pakaian baru | other | Pakaian, Syukur & pujian, Keselamatan & pertolongan |
| equran-doa-1 | Menyerahkan diri sebelum terlelap | sleep | Tidur & terbangun |
| equran-doa-11 | Persaksian iman sesudah wudu | other | Wudu, Iman & petunjuk |
| equran-doa-5 | Dzikir ketika terjaga pada malam hari | sleep | Tidur & terbangun |
| equran-doa-7 | Syukur atas kehidupan yang dikembalikan | sleep | Tidur & terbangun |
| equran-doa-19 | Memohon hujan yang membawa kehidupan | other | Hujan, angin & cuaca |
| equran-doa-15 | Agar nikmat dan keselamatan tetap terjaga | protection | Keselamatan & pertolongan |
| equran-doa-17 | Menjaga tauhid dalam sadar dan lalai | protection | Iman & petunjuk, Tobat & ampunan, Keselamatan & pertolongan |
| equran-doa-18 | Memohon kebaikan angin | other | Hujan, angin & cuaca, Keselamatan & pertolongan |
| equran-doa-36 | Memohon kemudahan dalam kesulitan | anxiety | Kesulitan & keputusan |
| equran-doa-32 | Ketika meletakkan jenazah di liang kubur | loss | Kehilangan & kematian |
| equran-doa-25 | Memohon perlindungan ketika tubuh terasa sakit | health | Sakit & kesehatan |
| equran-doa-38 | Harapan di tengah musibah | other | Kehilangan & kematian, Sabar & tawakal |
| equran-doa-28 | Ampunan dan rahmat menjelang akhir hayat | health | Kehilangan & kematian, Tobat & ampunan, Peristiwa pada masa Nabi |
| equran-doa-23 | Memohon kebaikan pasangan | other | Pernikahan & suami istri |
| equran-doa-22 | Berkah bagi pasangan pengantin | other | Pernikahan & suami istri, Salam & adab pergaulan |
| equran-doa-30 | Doa Nabi untuk Abu Salamah yang telah wafat | loss | Kehilangan & kematian, Peristiwa pada masa Nabi |
| equran-doa-40 | Memuji Allah dalam setiap keadaan | gratitude | Syukur & pujian, Salam & adab pergaulan |
| equran-doa-33 | Ampunan dan keteguhan bagi yang dimakamkan | loss | Kehilangan & kematian, Tobat & ampunan |
| equran-doa-24 | Perlindungan sebelum hubungan suami istri | other | Pernikahan & suami istri, Anak & keturunan, Keselamatan & pertolongan |
| equran-doa-34 | Salam dan doa ketika berziarah kubur | loss | Kehilangan & kematian |
| equran-doa-31 | Menguatkan hati yang sedang berduka | loss | Kehilangan & kematian, Sabar & tawakal |
| equran-doa-52 | Pujian menjelang subuh dalam perjalanan | travel | Perjalanan & kendaraan, Syukur & pujian |
| equran-doa-48 | Syukur dan ampunan saat naik kendaraan | travel, forgiveness, gratitude | Perjalanan & kendaraan, Tobat & ampunan, Syukur & pujian |
| equran-doa-47 | Keteguhan, hati yang bersih, dan syukur | other | Sabar & tawakal, Syukur & pujian, Kebaikan & akhlak |
| equran-doa-45 | Terima kasih ketika melunasi pinjaman | other | Rezeki & kecukupan, Salam & adab pergaulan |
| equran-doa-58 | Berlindung kepada Allah dari setan | other | Keselamatan & pertolongan, Kebaikan & akhlak |
| equran-doa-44 | Berkah bagi keluarga dan harta pemberi | other | Rezeki & kecukupan, Keluarga, Salam & adab pergaulan, Peristiwa pada masa sahabat |
| equran-doa-49 | Menitipkan orang tercinta kepada Allah | travel | Perjalanan & kendaraan, Keluarga, Keselamatan & pertolongan |
| equran-doa-43 | Kecukupan dari rezeki yang halal | provision | Rezeki & kecukupan |
| equran-doa-46 | Memohon keluasan karunia dan rahmat | other | Rezeki & kecukupan |
| equran-doa-50 | Menitipkan iman dan amanah seorang musafir | travel | Perjalanan & kendaraan |
| equran-doa-57 | Pujian ketika kembali dari perjalanan | travel, gratitude | Perjalanan & kendaraan, Syukur & pujian |
| equran-doa-54 | Memohon kebaikan tempat yang dikunjungi | travel | Perjalanan & kendaraan |
| equran-doa-60 | Memohon surga dan keselamatan dari neraka | other | Salat, azan & masjid, Akhirat & surga |
| equran-doa-64 | Tuntunan menuju amal dan akhlak terbaik | other | Salat, azan & masjid, Kebaikan & akhlak |
| equran-doa-84 | Ampunan dan langkah yang teguh | other | Tobat & ampunan, Sabar & tawakal, Keselamatan & pertolongan, Kisah dalam Al-Quran |
| equran-doa-65 | Perlindungan dari akhlak dan keinginan tercela | other | Kebaikan & akhlak, Keselamatan & pertolongan |
| equran-doa-82 | Ampunan, rahmat, petunjuk, keselamatan, dan rezeki | other | Tobat & ampunan, Iman & petunjuk, Sakit & kesehatan, Rezeki & kecukupan |
| equran-doa-75 | Kesucian hati dan penjagaan kehormatan | other | Kebaikan & akhlak, Tobat & ampunan, Peristiwa pada masa Nabi |
| equran-doa-78 | Keteguhan hati dalam agama | other | Iman & petunjuk, Sabar & tawakal |
| equran-doa-79 | Iman yang memohon ampunan dan rahmat | other | Iman & petunjuk, Tobat & ampunan |
| equran-doa-83 | Memohon rahmat dan kecukupan hidup | other | Tobat & ampunan, Sakit & kesehatan, Rezeki & kecukupan |
| equran-doa-85 | Ampunan yang meliputi seluruh kesalahan | other | Tobat & ampunan |
| equran-doa-77 | Memohon perlindungan bagi dua anak | protection, children | Keselamatan & pertolongan, Anak & keturunan |
| equran-doa-63 | Keindahan budi pekerti | other | Kebaikan & akhlak |
| equran-doa-92 | Hati yang khusyuk dan ilmu yang bermanfaat | other | Belajar & bekerja, Cinta Allah & ketaatan |
| equran-doa-102 | Jiwa yang disucikan oleh Allah | other | Kebaikan & akhlak, Cinta Allah & ketaatan |
| equran-doa-93 | Perlindungan dari akhir yang mengerikan | other | Keselamatan & pertolongan, Kehilangan & kematian |
| equran-doa-98 | Pemahaman yang dalam tentang agama | learning | Belajar & bekerja |
| equran-doa-97 | Memilih ilmu yang bermanfaat | other | Belajar & bekerja |
| equran-doa-104 | Kebaikan agama, kehidupan, dan tempat kembali | other | Cinta Allah & ketaatan, Kebaikan & akhlak, Akhirat & surga |
| equran-doa-110 | Cinta Allah dan amal yang mendekatkan | other | Cinta Allah & ketaatan, Kebaikan & akhlak |
| equran-doa-101 | Petunjuk, takwa, kehormatan, dan kecukupan | other | Iman & petunjuk, Kebaikan & akhlak, Rezeki & kecukupan |
| equran-doa-106 | Berkah pada buah, kota, dan takaran rezeki | other | Makan, minum & jamuan, Rezeki & kecukupan, Sesama & kaum beriman, Peristiwa pada masa Nabi |
| equran-doa-89 | Ampunan pada hari pembalasan | other | Tobat & ampunan, Akhirat & surga |
| equran-doa-118 | Petunjuk dan ketepatan langkah | other | Iman & petunjuk, Kesulitan & keputusan |
| equran-doa-123 | Berpegang pada Islam hingga perjumpaan dengan Allah | other | Iman & petunjuk, Sabar & tawakal, Akhirat & surga |
| equran-doa-132 | Persaksian dan keridaan saat mendengar azan | other | Salat, azan & masjid, Iman & petunjuk |
| equran-doa-134 | Memohon kedudukan mulia bagi Nabi setelah azan | other | Salat, azan & masjid, Salawat kepada Nabi |
| equran-doa-121 | Teguh dan menjadi pembawa petunjuk | other | Iman & petunjuk, Sabar & tawakal |
| equran-doa-141 | Syukur ketika berbuka puasa | other | Puasa & Ramadan, Syukur & pujian |
| equran-doa-125 | Hati yang cukup dan rezeki yang berkah | other | Rezeki & kecukupan |
| equran-doa-140 | Doa bagi yang memberi makan dan minum | other | Makan, minum & jamuan, Salam & adab pergaulan |
| equran-doa-124 | Iman yang menetap dan kenikmatan abadi | other | Iman & petunjuk, Akhirat & surga, Peristiwa pada masa sahabat |
| equran-doa-130 | Mengucap salam | protection | Salam & adab pergaulan |
| equran-doa-136 | Menyebut nama Allah ketika terlupa sebelum makan | other | Makan, minum & jamuan |
| equran-doa-122 | Iman, keyakinan, dan pemahaman yang bertambah | other | Iman & petunjuk, Belajar & bekerja, Peristiwa pada masa sahabat |
| equran-doa-139 | Syukur setelah menikmati makanan | other | Makan, minum & jamuan, Syukur & pujian |
| equran-doa-131 | Salam ketika memasuki rumah yang tidak berpenghuni | other | Masuk & keluar rumah, Salam & adab pergaulan |
| equran-doa-144 | Takbir hari tasyrik — atsar Ibnu Masud | other | Hari raya & kurban, Syukur & pujian, Peristiwa pada masa sahabat |
| equran-doa-155 | Perlindungan dari keburukan amal | other | Keselamatan & pertolongan, Kebaikan & akhlak |
| equran-doa-145 | Saling mendoakan penerimaan amal pada hari raya | other | Hari raya & kurban, Salam & adab pergaulan, Kebaikan & akhlak |
| equran-doa-154 | Perlindungan dari kelemahan hati dan fitnah dunia | other | Salat, azan & masjid, Keselamatan & pertolongan |
| equran-doa-149 | Perlindungan dari beratnya cobaan | other | Keselamatan & pertolongan, Sabar & tawakal |
| equran-doa-152 | Perlindungan dalam hidup, kematian, dan kubur | other | Keselamatan & pertolongan, Akhirat & surga |
| equran-doa-160 | Keselamatan dari neraka dan ujian harta | other | Keselamatan & pertolongan, Akhirat & surga, Rezeki & kecukupan |
| equran-doa-142 | Berkah bagi tuan rumah yang menjamu orang berpuasa | other | Makan, minum & jamuan, Puasa & Ramadan, Salam & adab pergaulan |
| equran-doa-153 | Perlindungan dari dosa, utang, dan segala fitnah | other | Keselamatan & pertolongan, Rezeki & kecukupan, Akhirat & surga |
| equran-doa-157 | Menjaga pendengaran, pandangan, lisan, dan hati | other | Kebaikan & akhlak, Keselamatan & pertolongan |
| equran-doa-146 | Doa Nabi bagi diri, keluarga, dan umatnya ketika berkurban | other | Hari raya & kurban, Peristiwa pada masa Nabi |
| equran-doa-147 | Melepaskan hati dari firasat sial | patience | Iman & petunjuk, Sabar & tawakal |
| equran-doa-165 | Perlindungan dari lapar dan khianat | other | Keselamatan & pertolongan, Rezeki & kecukupan, Kebaikan & akhlak |
| equran-doa-162 | Perlindungan dari setan, bisa, dan pandangan buruk | other | Anak & keturunan, Keselamatan & pertolongan |
| equran-doa-164 | Perlindungan dalam waktu dan pergaulan | other | Keselamatan & pertolongan, Salam & adab pergaulan |
| equran-doa-185 | Mengakui kehendak Allah saat melihat kebaikan | other | Syukur & pujian, Kisah dalam Al-Quran |
| equran-doa-170 | Perlindungan dari kekurangan dan kezaliman | other | Keselamatan & pertolongan, Sesama & kaum beriman, Rezeki & kecukupan |
| equran-doa-186 | Doa Nabi untuk Ansar dan Muhajirin saat penggalian Khandaq | other | Peristiwa pada masa Nabi, Sesama & kaum beriman, Akhirat & surga |
| equran-doa-166 | Allah mencukupi dan kepada-Nya kami berserah | patience, hereafter | Sabar & tawakal, Akhirat & surga |
| equran-doa-169 | Perlindungan dari penyakit yang berat | other | Sakit & kesehatan, Keselamatan & pertolongan |
| equran-doa-171 | Perlindungan dari fitnah dunia dan akhirat | other | Keselamatan & pertolongan, Akhirat & surga |
| equran-doa-178 | Seluruh kebaikan yang dimohon Nabi | other | Kebaikan & akhlak, Akhirat & surga |
| equran-doa-191 | Membalas kebaikan dengan doa | other | Salam & adab pergaulan |
| equran-doa-193 | Menjawab ungkapan cinta karena Allah | other | Salam & adab pergaulan, Cinta Allah & ketaatan |
| equran-doa-202 | Ampunan bagi diri yang banyak bersalah | other | Salat, azan & masjid, Tobat & ampunan |
| equran-doa-195 | Doa Nabi bagi mukmin yang terkena celaan beliau | other | Peristiwa pada masa Nabi |
| equran-doa-187 | Kehidupan sejati adalah kehidupan akhirat | other | Akhirat & surga |
| equran-doa-190 | Memohon petunjuk bagi yang bersin | other | Salam & adab pergaulan, Iman & petunjuk |
| equran-doa-201 | Istigfar kepada Allah Yang Mahahidup | forgiveness | Tobat & ampunan |
| equran-doa-208 | Empat kalimat pengagungan Allah | other | Syukur & pujian, Iman & petunjuk |
| equran-doa-199 | Jawaban singkat atas salam | other | Salam & adab pergaulan |
| equran-doa-206 | Tasbih dan pujian kepada Yang Mahaagung | other | Syukur & pujian |
| equran-doa-203 | Kembali kepada Allah dengan tobat | other | Tobat & ampunan |
| equran-doa-188 | Bertawasul dengan keesaan dan kesempurnaan Allah | guidance | Iman & petunjuk |
| equran-doa-194 | Membalas doa keberkahan — doa umum | other | Salam & adab pergaulan |
| equran-doa-196 | Menjaga kerendahan hati ketika dipuji | other | Kebaikan & akhlak, Salam & adab pergaulan |
| equran-doa-216 | Perlindungan dari kesewenang-wenangan penguasa | other | Sesama & kaum beriman, Keselamatan & pertolongan |
| equran-doa-223 | Petunjuk, keselamatan, dan keberkahan dalam qunut | other | Salat, azan & masjid, Iman & petunjuk, Sakit & kesehatan |
| equran-doa-214 | Istigfar dan tobat penutup pertemuan | other | Pertemuan & khotbah, Tobat & ampunan |
| equran-doa-213 | Takwa, keyakinan, dan penjagaan agama | other | Pertemuan & khotbah, Iman & petunjuk, Keselamatan & pertolongan |
| equran-doa-210 | Tasbih dan tahmid sebanyak ciptaan-Nya | gratitude | Syukur & pujian |
| equran-doa-217 | Pertolongan menghadapi pasukan yang memusuhi | other | Peristiwa pada masa Nabi, Keselamatan & pertolongan |
| equran-doa-219 | Memohon kecukupan perlindungan Allah | other | Keselamatan & pertolongan, Peristiwa pada masa Nabi |
| equran-doa-226 | Memohon pilihan terbaik dalam istikharah | other | Kesulitan & keputusan, Salat, azan & masjid |
| equran-doa-225 | Tasbih sesudah witir | gratitude | Salat, azan & masjid, Syukur & pujian |
| equran-doa-212 | Ampunan dalam pertemuan | other | Pertemuan & khotbah, Tobat & ampunan |
| equran-doa-215 | Perlindungan ketika menghadapi ancaman | other | Keselamatan & pertolongan |
| equran-doa-224 | Berlindung dengan keridaan dan pemaafan Allah | other | Salat, azan & masjid, Tobat & ampunan, Keselamatan & pertolongan |
| equran-doa-211 | Khutbatul Hajat — pujian, syahadat, dan nasihat takwa | other | Pertemuan & khotbah, Pernikahan & suami istri, Cinta Allah & ketaatan |
| equran-doa-218 | Pertolongan dalam menghadapi musuh | other | Peristiwa pada masa Nabi, Keselamatan & pertolongan |
| scrape-doa-1239da3babb5 | Pendengaran dan penglihatan yang terpelihara | other | Sakit & kesehatan, Sesama & kaum beriman |
| scrape-doa-9777373232b8 | Pujian ketika kesusahan menghimpit | gratitude | Cemas & sedih, Syukur & pujian |
| scrape-doa-cd559815e745 | Berserah dan berlindung dari kesesatan | protection | Iman & petunjuk, Sabar & tawakal, Keselamatan & pertolongan |
| scrape-doa-0706cd6c216f | Keselamatan pada hari kebangkitan | protection | Tidur & terbangun, Akhirat & surga |
| scrape-doa-9f0b8a3579e5 | Perlindungan dari utang dan tekanan musuh | provision, protection | Rezeki & kecukupan, Keselamatan & pertolongan |
| scrape-doa-ebfac34d10f4 | Perlindungan dari dosa dan beban utang | provision, protection | Salat, azan & masjid, Rezeki & kecukupan, Keselamatan & pertolongan |
| scrape-doa-eb9156d1566e | Perlindungan dari tetangga yang buruk | protection | Salam & adab pergaulan, Keselamatan & pertolongan |
| scrape-doa-c6425e20f6b4 | Hati yang diarahkan kepada ketaatan | other | Iman & petunjuk, Cinta Allah & ketaatan |
| scrape-doa-09a353ba7adf | Syukur atas makanan dan tempat bernaung | gratitude | Tidur & terbangun, Makan, minum & jamuan, Syukur & pujian |
| scrape-doa-781a78360f8f | Berserah kepada Allah sebelum tidur | sleep | Tidur & terbangun |
| scrape-doa-1af752bc4a7b | Agar tidak bersama kaum yang zalim | other | Akhirat & surga, Kisah dalam Al-Quran |
| scrape-doa-92bc6dfb4e73 | Allah sumber keselamatan | protection | Salat, azan & masjid, Syukur & pujian |
| scrape-doa-316af44f3226 | Memohon pemimpin yang baik — doa umum | deeds | Sesama & kaum beriman |
| scrape-doa-9b380f1b5616 | Tasbih ketika mendengar guruh | other | Hujan, angin & cuaca, Syukur & pujian |
| scrape-doa-882fbfd427f4 | Pertolongan untuk berdzikir, bersyukur, dan beribadah | protection | Salat, azan & masjid, Syukur & pujian, Cinta Allah & ketaatan |
| scrape-doa-53661e4fc44a | Ampunan dan kerajaan dalam doa Sulaiman | forgiveness | Kisah dalam Al-Quran, Tobat & ampunan |
| scrape-doa-5afcf057045d | Mendoakan berkah keluarga dan rezeki orang lain | provision | Keluarga, Rezeki & kecukupan, Peristiwa pada masa Nabi |
| scrape-doa-182af71a8270 | Pertolongan beribadah bagi kita bersama | protection | Cinta Allah & ketaatan, Syukur & pujian |
| scrape-doa-1f8de487ce2f | Petunjuk ketika manusia berbeda tentang kebenaran | guidance | Salat, azan & masjid, Iman & petunjuk |
| scrape-doa-5c6acb9890cf | Berkah atas harta dan keturunan | children | Anak & keturunan, Rezeki & kecukupan, Peristiwa pada masa Nabi |
| scrape-doa-73ef998c981f | Memohon dengan pujian dan nama-nama Allah | gratitude | Syukur & pujian |
| scrape-doa-f4d4b16611aa | Pertolongan, syukur, dan hati yang kembali | gratitude, protection | Syukur & pujian, Keselamatan & pertolongan |
| scrape-doa-83060337d5c2 | Doa Nabi pada hari Uhud ketika pasukan musyrik mundur | gratitude, guidance | Peristiwa pada masa Nabi |
| scrape-doa-92971200aa1b | Penjagaan dalam Islam pada setiap keadaan | other | Iman & petunjuk, Keselamatan & pertolongan |
| scrape-doa-7b09dd9f8cb1 | Ketakwaan jiwa dan perlindungan dari keburukan batin | protection | Kebaikan & akhlak, Cinta Allah & ketaatan, Keselamatan & pertolongan |
| scrape-doa-0ac7adea8fe9 | Tauhid dan pengakuan atas pemberian Allah | guidance | Salat, azan & masjid, Iman & petunjuk, Syukur & pujian |
| scrape-doa-9800fab5b9f3 | Pembersihan dosa dan kejernihan hati | other | Tobat & ampunan, Kebaikan & akhlak |
| scrape-doa-61ccb59d7821 | Berlindung kepada Allah dan memohon pelunasan utang | sleep, provision, protection | Tidur & terbangun, Rezeki & kecukupan, Keselamatan & pertolongan |
| scrape-doa-4dae5a208103 | Memohon hujan turun di tempat yang bermanfaat | other | Hujan, angin & cuaca |
| scrape-doa-1eb26a098a50 | Ampunan dengan menyebut keesaan Allah | forgiveness, guidance | Salat, azan & masjid, Tobat & ampunan, Iman & petunjuk |
| scrape-doa-69130621f3ac | Cinta Allah, ampunan, dan keteguhan — doa umum penulis | forgiveness, patience | Cinta Allah & ketaatan, Tobat & ampunan, Sabar & tawakal |
| scrape-doa-fdaa008a995e | Tauhid yang tulus setelah salat | salah, guidance | Salat, azan & masjid, Iman & petunjuk |
| scrape-doa-8831ee0f1bc2 | Pujian dan penyerahan diri dalam salat malam | salah, gratitude | Salat, azan & masjid, Syukur & pujian |
| scrape-doa-376f50d9b07f | Memohon pertolongan berupa hujan | protection | Hujan, angin & cuaca |
| book-doa-27 | Cahaya pada hati dan seluruh arah kehidupan | other | Salat, azan & masjid, Iman & petunjuk |
| book-doa-5 | Perlindungan dari panas neraka dan azab kubur | protection | Akhirat & surga, Keselamatan & pertolongan |
| book-doa-20 | Ampunan dan kebebasan dari belenggu | forgiveness | Tidur & terbangun, Tobat & ampunan |
| book-doa-33 | Perlindungan dari kesesatan dan kezaliman | protection | Masuk & keluar rumah, Keselamatan & pertolongan |
| book-doa-15 | Ampunan bagi setiap dosa, besar dan kecil | forgiveness | Salat, azan & masjid, Tobat & ampunan |
| book-doa-16 | Penyucian dari dosa dan kesalahan | other | Salat, azan & masjid, Tobat & ampunan |
| book-doa-58 | Agar terjaga dari kehinaan pada hari kiamat | other | Akhirat & surga |
| book-doa-68 | Menyerahkan seluruh urusan kepada rahmat Allah | other | Cemas & sedih, Sabar & tawakal |
| book-doa-77 | Perlindungan dari kelemahan, penyakit, dan kerusakan iman | guidance, protection | Sakit & kesehatan, Iman & petunjuk, Keselamatan & pertolongan |
| book-doa-74 | Pemaafan, afiat, dan keyakinan — redaksi adaptasi | health | Sakit & kesehatan, Tobat & ampunan, Iman & petunjuk |
| book-doa-55 | Perlindungan dari kesempitan dunia dan hari kiamat | protection, hereafter | Salat, azan & masjid, Keselamatan & pertolongan, Akhirat & surga |
| book-doa-95 | Memohon pelindung dan penolong bagi yang tertindas | other | Sesama & kaum beriman, Keselamatan & pertolongan, Kisah dalam Al-Quran |
| scrape-doa-ce39d530aa3b | Doa Nabi tentang amanah mengurus umat | other | Sesama & kaum beriman, Peristiwa pada masa Nabi |
| scrape-doa-3e51d4decfde | Memohon kebaikan angin — riwayat Aisyah yang lengkap | protection | Hujan, angin & cuaca, Keselamatan & pertolongan |
| scrape-doa-30389d2842db | Ruqyah memohon kesembuhan dengan izin Allah | health | Sakit & kesehatan |
| scrape-doa-4c7b3e378529 | Berkah, ampunan, dan rahmat bagi pemberi jamuan | provision, forgiveness | Makan, minum & jamuan, Salam & adab pergaulan, Tobat & ampunan |
| scrape-doa-1fc0bc32859c | Doa Nabi memohon petunjuk bagi Daus | guidance | Peristiwa pada masa Nabi, Iman & petunjuk |
| scrape-doa-165e0b9b143a | Ruqyah Jibril bagi Nabi | protection | Sakit & kesehatan, Peristiwa pada masa Nabi |
| scrape-doa-f78fe4b71498 | Salawat Ibrahimiyah — riwayat Kaab bin Ujrah | other | Salawat kepada Nabi |
| scrape-doa-8fb2f9de54b5 | Doa Umar memohon syahid dan wafat di negeri Rasul | other | Peristiwa pada masa sahabat, Akhirat & surga |
| scrape-doa-2fe610cd0fa6 | Ucapan Umar saat istisqa bersama Al-Abbas | other | Peristiwa pada masa sahabat, Hujan, angin & cuaca |
| scrape-doa-275ecb43d10a | Doa Nabi memohon kecukupan rezeki bagi keluarganya | provision | Peristiwa pada masa Nabi, Rezeki & kecukupan, Keluarga |
| scrape-doa-d0be13647868 | Tasbih dan ampunan dalam rukuk dan sujud | forgiveness | Salat, azan & masjid, Syukur & pujian, Tobat & ampunan |
| scrape-doa-89e5706a98e4 | Doa Nabi bagi kesembuhan dan hijrah Saad | other | Peristiwa pada masa Nabi, Sakit & kesehatan |
| scrape-doa-6d1a796f102a | Usia yang panjang dalam ketaatan | forgiveness | Kebaikan & akhlak, Akhirat & surga |
| scrape-doa-c7f280136118 | Ketenangan hati dan tawakal | patience | Cemas & sedih, Sabar & tawakal |
| scrape-doa-8569d39058f7 | Ampunan dan hati yang bersih | forgiveness | Tobat & ampunan |
| scrape-doa-8ec0471a20f9 | Doa jenazah riwayat Auf bin Malik | forgiveness, loss, hereafter | Tobat & ampunan, Kehilangan & kematian, Akhirat & surga |
| scrape-doa-9a388105ddc7 | Memohon hujan yang menjadi kekuatan dan bekal hidup | other | Hujan, angin & cuaca |
| scrape-doa-62bf7071a168 | Pujian setelah makan kepada Tuhan yang selalu kita butuhkan | gratitude | Makan, minum & jamuan, Syukur & pujian |
| scrape-doa-eb60694703be | Perlindungan dalam salat dari fitnah, dosa, dan utang | provision, salah, protection | Rezeki & kecukupan, Salat, azan & masjid, Keselamatan & pertolongan |
| scrape-doa-3915e4c91439 | Tauhid, takbir, dan pujian yang diajarkan kepada seorang Arab Badui | gratitude, guidance | Syukur & pujian, Iman & petunjuk |
| scrape-doa-b34380d11708 | Ampunan bagi kaum beriman, yang hidup dan yang telah wafat | forgiveness | Sesama & kaum beriman, Tobat & ampunan, Kehilangan & kematian |
| scrape-doa-eeea490fdaea | Memohon beratnya kebaikan pada timbangan akhirat | forgiveness, deeds, hereafter | Kebaikan & akhlak, Akhirat & surga |
| scrape-doa-4c40c1fd593b | Doa Nabi agar Ibnu Abbas memahami agama | learning | Peristiwa pada masa Nabi, Belajar & bekerja |
| quran-dua-14-39 | Syukur Ibrahim atas anak yang dianugerahkan pada usia senja | gratitude, children | Kisah dalam Al-Quran, Anak & keturunan, Syukur & pujian |
| scrape-doa-5d9ffe5c63ff | Pertolongan dalam ibadah dan keteguhan mengikuti Sunnah | gratitude | Cinta Allah & ketaatan, Syukur & pujian, Sabar & tawakal |
| scrape-doa-f972bcc2902d | Empat perlindungan setelah tasyahhud — riwayat Abu Hurairah | protection | Salat, azan & masjid, Keselamatan & pertolongan, Akhirat & surga |
| scrape-doa-e604cd77d5d5 | Memohon perlindungan ketika awan muncul di ufuk | protection | Hujan, angin & cuaca, Keselamatan & pertolongan |
| scrape-doa-b182243e4f7f | Petikan qunut menghadapi penghalang jalan Allah — atsar masa Umar | other | Peristiwa pada masa sahabat, Salat, azan & masjid |
| scrape-doa-a7fc42e10dd5 | Penghambaan dan pengharapan dalam qunut pada masa Umar | other | Peristiwa pada masa sahabat, Salat, azan & masjid, Puasa & Ramadan |
| scrape-doa-84cf10175b64 | Petikan doa Nabi terhadap penindas dari Mudhar | other | Peristiwa pada masa Nabi |
| scrape-doa-d7954d228915 | Pujian Ibnu Masud atas pemaafan Allah pada hari yang baru | morning | Pagi, Syukur & pujian, Peristiwa pada masa sahabat |
| scrape-doa-d3bd524004a8 | Memohon perlindungan dari setan dan mimpi yang buruk | sleep, protection | Tidur & terbangun, Keselamatan & pertolongan |
| scrape-doa-bc997384d6e9 | Kebaikan dunia dan akhirat — lafaz Allahumma Rabbana | protection, hereafter | Kebaikan & akhlak, Akhirat & surga |
| scrape-doa-ddde36dbeb42 | Memohon curahan hujan — lafaz Allahumma isqina | other | Hujan, angin & cuaca |
| scrape-doa-7bc510ec47bd | Empat tasbih dalam riwayat Juwairiyah | gratitude | Pagi, Syukur & pujian |
| scrape-doa-a0da64cf7837 | Keteguhan hati bersama — adaptasi doa dalam bentuk jamak | patience | Iman & petunjuk, Sabar & tawakal |
| scrape-doa-istighfar-salat-591 | Memohon ampun selepas salat | forgiveness | Salat, azan & masjid, Tobat & ampunan |
| scrape-doa-1a39dc9bbad7 | Tasbih, tahmid, dan takbir selepas salat | gratitude | Salat, azan & masjid, Syukur & pujian |
| hisn-93-tahlil-100 | Tahlil seratus kali sehari | morning, gratitude, guidance | Pagi, Syukur & pujian, Iman & petunjuk |

## Regresi untuk publikasi berikutnya

Jalankan audit setelah publikasi, perubahan tag maupun perubahan isi. Entri baru atau fingerprint berubah tidak mewarisi keputusan lama: pembaca tetap dapat menemukannya lewat fallback tag/Doa lainnya, sedangkan audit menandainya untuk telaah ulang. Baca isi yang berubah sebelum memperbarui keputusan. Jangan menghilangkan fallback, melewati gate publikasi, atau menganggap bebas Doa lainnya sebagai bukti otomatis ketepatan editorial.
