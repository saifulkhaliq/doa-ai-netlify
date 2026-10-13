-- Perbaikan catatan_en untuk 3 entri yang sudah tayang.
-- Jalankan di Supabase Dashboard -> SQL Editor (sekali saja).
-- Kode aplikasi (terbaru) sudah bisa menampilkan catatan_en sesuai bahasa.

UPDATE doa_entries
SET sumber = sumber || '{"catatan_en": "Also narrated by At-Tirmidzi no. 3426"}'::jsonb
WHERE id = 'doa-keluar-rumah';

UPDATE doa_entries
SET sumber = sumber || '{"catatan_en": "Graded sahih by hadith researchers"}'::jsonb
WHERE id = 'doa-menuntut-ilmu';

UPDATE doa_entries
SET sumber = sumber || '{"catatan_en": "Also narrated by Imam Muslim"}'::jsonb
WHERE id = 'doa-kesembuhan';

-- Verifikasi (harusnya 3 baris, masing-masing punya catatan_en):
SELECT id, sumber->>'catatan_en' AS catatan_en
FROM doa_entries
WHERE id IN ('doa-keluar-rumah', 'doa-menuntut-ilmu', 'doa-kesembuhan');
