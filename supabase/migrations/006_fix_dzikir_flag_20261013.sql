-- Perbaiki label "Butuh terjemahan ID" pada draf dzikir pagi/petang.
-- Bahasa Indonesia sudah ada dari sumber; yang kosong hanya transliterasi & Inggris.
-- Jalankan di Supabase SQL Editor (aman diulang).
UPDATE doa_entries SET butuh_terjemahan_id = false WHERE id LIKE 'dzikir-%';
