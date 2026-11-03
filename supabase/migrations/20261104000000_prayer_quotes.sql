begin;

create table public.prayer_quotes (
  id text primary key,
  kind text not null check (kind in ('quran', 'hadith', 'athar', 'scholar')),
  arabic text not null check (btrim(arabic) <> ''),
  meaning_id text not null check (btrim(meaning_id) <> ''),
  meaning_en text not null check (btrim(meaning_en) <> ''),
  reference text not null check (btrim(reference) <> ''),
  source_url text not null check (source_url like 'https://%'),
  grade text not null,
  excerpt boolean not null default false,
  status text not null default 'draf' check (status in ('draf', 'disetujui')),
  review_note text not null check (btrim(review_note) <> ''),
  approved_by text,
  approved_at timestamptz,
  check (status = 'draf' or (
    nullif(btrim(approved_by), '') is not null and approved_at is not null
    and (kind <> 'hadith' or grade in ('sahih', 'sahih-al-albani'))
  ))
);

alter table public.prayer_quotes enable row level security;
revoke all on public.prayer_quotes from public, anon, authenticated;
grant select (id, kind, arabic, meaning_id, meaning_en, reference, source_url, grade, excerpt, status)
  on public.prayer_quotes to anon, authenticated;
grant select, insert, update on public.prayer_quotes to service_role;
create policy "read approved quotes" on public.prayer_quotes for select to anon, authenticated
  using (status = 'disetujui');

create function public.random_prayer_quote()
returns table (
  id text, kind text, arabic text, meaning_id text, meaning_en text,
  reference text, source_url text, grade text, excerpt boolean
)
language sql volatile security invoker set search_path = ''
as $$
  select q.id, q.kind, q.arabic, q.meaning_id, q.meaning_en,
         q.reference, q.source_url, q.grade, q.excerpt
  from public.prayer_quotes q
  where q.status = 'disetujui'
  order by random()
  limit 1
$$;
revoke all on function public.random_prayer_quote() from public;
grant execute on function public.random_prayer_quote() to anon, authenticated;

insert into public.prayer_quotes
(id, kind, arabic, meaning_id, meaning_en, reference, source_url, grade, excerpt, review_note)
values
('quran-2-186', 'quran', 'فَإِنِّي قَرِيبٌۖ أُجِيبُ دَعۡوَةَ ٱلدَّاعِ إِذَا دَعَانِۖ',
 'Sungguh, Aku dekat. Aku menjawab doa orang yang berdoa ketika ia berdoa kepada-Ku.',
 'I am indeed near. I answer the prayer of the one who calls upon Me.',
 'Al-Baqarah 2:186', 'https://quran.com/al-baqarah/186', 'quran', true,
 'Potongan ayat tentang kedekatan Allah dan jawaban atas doa. Cocokkan dengan ayat lengkap pada tautan. Makna ID dan EN disusun dari teks Arab.'),
('quran-40-60', 'quran', 'ٱدۡعُونِيٓ أَسۡتَجِبۡ لَكُمۡۚ',
 'Berdoalah kepada-Ku, niscaya Aku menjawab doamu.',
 'Call upon Me, and I will answer you.',
 'Ghafir 40:60', 'https://quran.com/ghafir/60', 'quran', true,
 'Potongan firman dalam ayat tentang perintah berdoa. Makna ID dan EN disusun dari teks Arab.'),
('muslim-482', 'hadith', 'أَقْرَبُ مَا يَكُونُ الْعَبْدُ مِنْ رَبِّهِ وَهُوَ سَاجِدٌ فَأَكْثِرُوا الدُّعَاءَ',
 'Seorang hamba paling dekat dengan Tuhannya saat bersujud. Maka perbanyaklah doa.',
 'A servant is closest to their Lord while prostrating, so pray often in prostration.',
 'Sahih Muslim 482', 'https://sunnah.com/muslim:482', 'sahih', false,
 'Matan riwayat Abu Hurairah dalam Sahih Muslim, bab bacaan rukuk dan sujud. Makna ID dan EN disusun dari matan.'),
('bukhari-6340', 'hadith', 'يُسْتَجَابُ لأَحَدِكُمْ مَا لَمْ يَعْجَلْ يَقُولُ دَعَوْتُ فَلَمْ يُسْتَجَبْ لِي',
 'Doa seseorang di antara kalian dijawab selama ia tidak tergesa-gesa dengan berkata, “Aku sudah berdoa, tetapi doaku belum dijawab.”',
 'Your prayer is answered as long as you do not grow impatient and say, “I prayed, but my prayer was not answered.”',
 'Sahih al-Bukhari 6340', 'https://sunnah.com/bukhari:6340', 'sahih', false,
 'Matan riwayat Abu Hurairah pada Kitab Doa. Bagian akhir dipertahankan untuk menjelaskan makna tergesa-gesa.'),
('abu-dawud-1479', 'hadith', 'الدُّعَاءُ هُوَ الْعِبَادَةُ',
 'Doa itu sendiri adalah ibadah.',
 'Supplication is itself an act of worship.',
 'Sunan Abi Dawud 1479', 'https://sunnah.com/abudawud:1479', 'sahih-al-albani', true,
 'Potongan riwayat An-Numan bin Basyir. Al-Albani menilai sahih. Kelanjutannya merujuk pada Ghafir 40:60.');

notify pgrst, 'reload schema';
commit;
