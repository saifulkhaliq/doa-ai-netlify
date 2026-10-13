-- Isi terjemahan Inggris untuk field sumber (kitab/nomor/derajat).
-- 2026-10-13. Jalankan di Supabase SQL Editor. Aman diulang (hanya isi yang masih kosong).

-- Kitab
UPDATE doa_entries
SET sumber = jsonb_set(sumber, '{kitab_en}', '"The Qur''an"')
WHERE sumber->>'kitab' = 'Al-Qur''an' AND sumber->>'kitab_en' IS NULL;

UPDATE doa_entries
SET sumber = jsonb_set(sumber, '{kitab_en}', '"Hisn al-Muslim"')
WHERE sumber->>'kitab' = 'Hisn al-Muslim' AND sumber->>'kitab_en' IS NULL;

-- Derajat
UPDATE doa_entries
SET sumber = jsonb_set(sumber, '{derajat_en}', '"Mutawatir"')
WHERE sumber->>'derajat' = 'Mutawatir' AND sumber->>'derajat_en' IS NULL;

UPDATE doa_entries
SET sumber = jsonb_set(sumber, '{derajat_en}', '"(needs review)"')
WHERE sumber->>'derajat' = '(perlu telaah)' AND sumber->>'derajat_en' IS NULL;

-- Nomor: QS. -> Qur'an, ; HR. -> Narrated by (transformasi di SQL)
UPDATE doa_entries
SET sumber = jsonb_set(sumber, '{nomor_en}',
  ('"' || replace(sumber->>'nomor', 'QS.', 'Qur''an,') || '"')::jsonb)
WHERE sumber->>'nomor' LIKE 'QS.%' AND sumber->>'nomor_en' IS NULL;

UPDATE doa_entries
SET sumber = jsonb_set(sumber, '{nomor_en}',
  ('"' || replace(sumber->>'nomor', 'HR.', 'Narrated by') || '"')::jsonb)
WHERE sumber->>'nomor' LIKE 'HR.%' AND sumber->>'nomor_en' IS NULL;
