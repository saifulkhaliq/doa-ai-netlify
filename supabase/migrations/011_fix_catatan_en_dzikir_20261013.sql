-- Perbaiki catatan_en dzikir yang tercampur bahasa ("Pagi adhkar" -> "Morning adhkar").
-- Jalankan di Supabase SQL Editor. Aman diulang.
UPDATE doa_entries
SET sumber = jsonb_set(sumber, '{catatan_en}', '"Morning adhkar from Hisn al-Muslim (data: api-dzikir-pagi-petang, MIT)"'::jsonb)
WHERE id LIKE 'dzikir-pagi-%'
  AND sumber->>'catatan_en' LIKE 'Pagi adhkar%';

UPDATE doa_entries
SET sumber = jsonb_set(sumber, '{catatan_en}', '"Evening adhkar from Hisn al-Muslim (data: api-dzikir-pagi-petang, MIT)"'::jsonb)
WHERE id LIKE 'dzikir-petang-%'
  AND sumber->>'catatan_en' LIKE 'Petang adhkar%';
