-- Cabut label "Butuh terjemahan ID" yang sudah basi.
-- File 007 telah mengisi judul & arti Indonesia; flag ini kini menyesatkan.
-- Aman diulang: hanya menyentuh baris yang judul & arti Indonesianya sudah terisi.
UPDATE doa_entries
SET butuh_terjemahan_id = false
WHERE butuh_terjemahan_id = true
  AND judul <> ''
  AND arti <> '';
