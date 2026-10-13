-- ============================================================
-- Migrasi 001: Korpus doa DOA-AI di Supabase (Postgres)
-- Jalankan di Supabase Dashboard -> SQL Editor (sekali saja).
-- ============================================================

-- ---------- Tabel entri korpus ----------
CREATE TABLE IF NOT EXISTS doa_entries (
  id                 text PRIMARY KEY,
  judul              text NOT NULL DEFAULT '',
  judul_en           text NOT NULL DEFAULT '',
  situasi            text NOT NULL DEFAULT '',
  situasi_en         text NOT NULL DEFAULT '',
  tags               text[] NOT NULL DEFAULT '{}',
  arab               text NOT NULL,
  transliterasi      text NOT NULL DEFAULT '',
  transliterasi_en   text NOT NULL DEFAULT '',
  arti               text NOT NULL DEFAULT '',
  arti_en            text NOT NULL DEFAULT '',
  sumber             jsonb NOT NULL DEFAULT '{}'::jsonb,
  konteks            text NOT NULL DEFAULT '',
  konteks_en         text NOT NULL DEFAULT '',
  status             text NOT NULL DEFAULT 'draf'
                     CHECK (status IN ('draf', 'disetujui')),
  catatan_telaah     text,
  ditelaah_oleh      text,
  sumber_asal        text,
  diambil_pada       date,
  butuh_terjemahan_id boolean NOT NULL DEFAULT false,
  created_at         timestamptz NOT NULL DEFAULT now(),
  updated_at         timestamptz NOT NULL DEFAULT now()
);

-- updated_at otomatis
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS trigger AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_doa_entries_updated_at ON doa_entries;
CREATE TRIGGER trg_doa_entries_updated_at
  BEFORE UPDATE ON doa_entries
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ---------- Row Level Security ----------
ALTER TABLE doa_entries ENABLE ROW LEVEL SECURITY;

-- Publik (anon key): hanya boleh BACA entri yang sudah disetujui.
-- Ini pertahanan berlapis: kalaupun ada bug di kode, draf tidak bisa bocor.
DROP POLICY IF EXISTS "publik baca yang disetujui" ON doa_entries;
CREATE POLICY "publik baca yang disetujui"
  ON doa_entries FOR SELECT
  USING (status = 'disetujui');

-- Admin memakai service_role key yang bypass RLS, jadi tidak perlu policy tulis.

-- ---------- Tabel heartbeat (cron terpisah) ----------
CREATE TABLE IF NOT EXISTS heartbeat (
  id         bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  sumber     text
);

ALTER TABLE heartbeat ENABLE ROW LEVEL SECURITY;
-- Tanpa policy publik: hanya service_role yang bisa baca/tulis.

-- ============================================================
-- SEED: 6 entri korpus awal (status 'disetujui' sementara,
-- dengan catatan wajib verifikasi ulang dewan penelaah).
-- Idempoten: ON CONFLICT DO NOTHING.
-- ============================================================

INSERT INTO doa_entries (id, judul, judul_en, situasi, situasi_en, tags, arab, transliterasi, transliterasi_en, arti, arti_en, sumber, konteks, konteks_en, status, catatan_telaah)
VALUES ('doa-kecemasan','Doa memohon perlindungan dari kecemasan dan kesedihan','Du''a for protection from anxiety and sorrow','Cemas, gelisah, atau sedih','Anxious, restless, or sad','{"cemas","gelisah","sedih","khawatir","stres","stress","takut","gugup","was-was","pekerjaan","anxiety","depresi","tertekan","anxious","sad","worried","depressed","fear","nervous","restless","sorrow","grief","work"}','اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْهَمِّ وَالْحَزَنِ، وَالْعَجْزِ وَالْكَسَلِ، وَالْبُخْلِ وَالْجُبْنِ، وَضَلَعِ الدَّيْنِ، وَغَلَبَةِ الرِّجَالِ','Allāhumma innī a''ūdzu bika minal-hammi wal-ḥazan, wal-''ajzi wal-kasal, wal-bukhli wal-jubn, wa ḍala''id-dain, wa ghalabatir-rijāl.','Allahumma inni a''udhu bika min al-hammi wal-hazan, wal-''ajzi wal-kasal, wal-bukhli wal-jubn, wa dala''id-dayn, wa ghalabatir-rijal.','Ya Allah, sesungguhnya aku berlindung kepada-Mu dari kegelisahan dan kesedihan, dari kelemahan dan kemalasan, dari kekikiran dan sifat pengecut, dari lilitan utang, dan dari penindasan orang-orang.','O Allah, I seek refuge in You from anxiety and sorrow, from weakness and laziness, from miserliness and cowardice, from the burden of debt, and from being overpowered by men.','{"kitab": "Shahih Al-Bukhari", "nomor": "6369", "derajat": "Shahih", "catatan": "Kitab Ad-Da''awat"}'::jsonb,'Dibaca kapan saja saat dilanda kecemasan, kesedihan, atau tekanan pikiran.','Recited whenever overwhelmed by anxiety, sorrow, or mental pressure.','disetujui','Perlu verifikasi ulang dewan penelaah (aturan 2026-10-13)')
ON CONFLICT (id) DO NOTHING;
INSERT INTO doa_entries (id, judul, judul_en, situasi, situasi_en, tags, arab, transliterasi, transliterasi_en, arti, arti_en, sumber, konteks, konteks_en, status, catatan_telaah)
VALUES ('doa-keluar-rumah','Doa keluar rumah','Du''a when leaving the house','Keluar rumah / bepergian','Leaving home / travelling','{"keluar rumah","bepergian","pergi","berangkat","kerja","kantor","safar","traveling","jalan","aktivitas","leaving","house","home","go out","travel","trip","journey","office","going"}','بِسْمِ اللَّهِ تَوَكَّلْتُ عَلَى اللَّهِ، لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ','Bismillāhi tawakkaltu ''alallāh, lā ḥaula wa lā quwwata illā billāh.','Bismillahi tawakkaltu ''alallah, la hawla wa la quwwata illa billah.','Dengan nama Allah, aku bertawakal kepada Allah. Tidak ada daya dan kekuatan kecuali dengan (pertolongan) Allah.','In the name of Allah, I place my trust in Allah. There is no power nor strength except with Allah.','{"kitab": "Sunan Abu Dawud", "nomor": "5095", "derajat": "Shahih", "catatan": "Juga diriwayatkan At-Tirmidzi no. 3426", "catatan_en": "Also narrated by At-Tirmidzi no. 3426"}'::jsonb,'Dibaca ketika keluar rumah, hendak bepergian, atau memulai aktivitas di luar.','Recited when leaving the house, travelling, or starting outdoor activities.','disetujui','Perlu verifikasi ulang dewan penelaah (aturan 2026-10-13)')
ON CONFLICT (id) DO NOTHING;
INSERT INTO doa_entries (id, judul, judul_en, situasi, situasi_en, tags, arab, transliterasi, transliterasi_en, arti, arti_en, sumber, konteks, konteks_en, status, catatan_telaah)
VALUES ('doa-menuntut-ilmu','Doa memohon ilmu yang bermanfaat','Du''a for beneficial knowledge','Belajar / menuntut ilmu','Studying / seeking knowledge','{"belajar","ilmu","ujian","sekolah","kuliah","test","pelajaran","menghafal","hafalan","skripsi","tugas","study","studying","learn","learning","knowledge","exam","school","college","university","test","memorize"}','اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا، وَرِزْقًا طَيِّبًا، وَعَمَلًا مُتَقَبَّلًا','Allāhumma innī as''aluka ''ilman nāfi''an, wa rizqan ṭayyiban, wa ''amalan mutaqabbalā.','Allahumma inni as''aluka ''ilman nafi''an, wa rizqan tayyiban, wa ''amalan mutaqabbala.','Ya Allah, sesungguhnya aku memohon kepada-Mu ilmu yang bermanfaat, rezeki yang baik, dan amal yang diterima.','O Allah, I ask You for beneficial knowledge, wholesome provision, and accepted deeds.','{"kitab": "Sunan Ibnu Majah", "nomor": "925", "derajat": "Shahih", "catatan": "Dishahihkan oleh para peneliti hadits", "catatan_en": "Graded sahih by hadith researchers"}'::jsonb,'Dibaca sebelum belajar, menuntut ilmu, atau mengawali aktivitas yang membutuhkan kefahaman.','Recited before studying, seeking knowledge, or beginning activities that require understanding.','disetujui','Perlu verifikasi ulang dewan penelaah (aturan 2026-10-13)')
ON CONFLICT (id) DO NOTHING;
INSERT INTO doa_entries (id, judul, judul_en, situasi, situasi_en, tags, arab, transliterasi, transliterasi_en, arti, arti_en, sumber, konteks, konteks_en, status, catatan_telaah)
VALUES ('doa-sebelum-tidur','Doa sebelum tidur','Du''a before sleeping','Menjelang tidur','Before sleep','{"tidur","malam","istirahat","mau tidur","insomnia","begadang","ngantuk","sleep","sleeping","night","bed","rest","insomnia"}','بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا','Bismikallāhumma amūtu wa aḥyā.','Bismikallahumma amutu wa ahya.','Dengan nama-Mu ya Allah, aku mati dan aku hidup.','In Your name, O Allah, I die and I live.','{"kitab": "Shahih Al-Bukhari", "nomor": "6324", "derajat": "Shahih", "catatan": "Kitab Ad-Da''awat"}'::jsonb,'Dibaca menjelang tidur, setelah berbaring.','Recited when about to sleep, after lying down.','disetujui','Perlu verifikasi ulang dewan penelaah (aturan 2026-10-13)')
ON CONFLICT (id) DO NOTHING;
INSERT INTO doa_entries (id, judul, judul_en, situasi, situasi_en, tags, arab, transliterasi, transliterasi_en, arti, arti_en, sumber, konteks, konteks_en, status, catatan_telaah)
VALUES ('doa-bangun-tidur','Doa bangun tidur','Du''a upon waking up','Bangun tidur','Waking up','{"bangun","pagi","bangun tidur","subuh","melek","wake","waking","morning","up"}','الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ','Alḥamdu lillāhilladzī aḥyānā ba''da mā amātanā wa ilaihin-nusyūr.','Alhamdu lillahil-ladhi ahyana ba''da ma amatana wa ilaihin-nushur.','Segala puji bagi Allah yang telah menghidupkan kami setelah mematikan kami, dan kepada-Nya kami dibangkitkan.','All praise is due to Allah who has given us life after causing us to die, and to Him is the resurrection.','{"kitab": "Shahih Al-Bukhari", "nomor": "6312", "derajat": "Shahih", "catatan": "Kitab Ad-Da''awat"}'::jsonb,'Dibaca segera setelah bangun tidur.','Recited immediately after waking up.','disetujui','Perlu verifikasi ulang dewan penelaah (aturan 2026-10-13)')
ON CONFLICT (id) DO NOTHING;
INSERT INTO doa_entries (id, judul, judul_en, situasi, situasi_en, tags, arab, transliterasi, transliterasi_en, arti, arti_en, sumber, konteks, konteks_en, status, catatan_telaah)
VALUES ('doa-kesembuhan','Doa memohon kesembuhan','Du''a for healing','Sakit / memohon kesembuhan','Illness / asking for healing','{"sakit","penyakit","sembuh","demam","flu","rumah sakit","menjenguk","operasi","sehat","sick","ill","illness","disease","heal","healing","cure","fever","flu","hospital","pain"}','أَذْهِبِ الْبَاسَ رَبَّ النَّاسِ، اشْفِ أَنْتَ الشَّافِي، لَا شِفَاءَ إِلَّا شِفَاؤُكَ، شِفَاءً لَا يُغَادِرُ سَقَمًا','Adzhibil-ba''sa rabban-nās, isyfi antasy-syāfī, lā syifā''a illā syifā''uk, syifā''an lā yughādiru saqamā.','Adhhib al-ba''sa rabban-nas, ishfi anta ash-shafi, la shifa''a illa shifa''uk, shifa''an la yughadiru saqama.','Hilangkanlah penyakit wahai Rabb manusia, sembuhkanlah. Engkaulah Yang Maha Menyembuhkan, tidak ada kesembuhan kecuali kesembuhan dari-Mu, yaitu kesembuhan yang tidak meninggalkan penyakit.','Remove the hardship, O Lord of mankind, cure, for You are the Curer. There is no cure except Your cure, a cure that leaves no illness behind.','{"kitab": "Shahih Al-Bukhari", "nomor": "5743", "derajat": "Shahih", "catatan": "Juga diriwayatkan Imam Muslim", "catatan_en": "Also narrated by Imam Muslim"}'::jsonb,'Dibaca untuk memohon kesembuhan, bagi diri sendiri maupun orang yang sedang sakit.','Recited to ask for healing, for oneself or for someone who is ill.','disetujui','Perlu verifikasi ulang dewan penelaah (aturan 2026-10-13)')
ON CONFLICT (id) DO NOTHING;
