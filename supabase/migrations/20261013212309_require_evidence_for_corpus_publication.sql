alter table public.doa_entries add constraint doa_publish_requires_review check (
 status <> 'disetujui' or (
 status_verifikasi = 'terverifikasi' and duplicate_of is null and jenis_materi in ('doa','dzikir')
 and btrim(coalesce(judul,'')) <> '' and btrim(coalesce(judul_en,'')) <> ''
 and btrim(coalesce(situasi,'')) <> '' and btrim(coalesce(situasi_en,'')) <> ''
 and btrim(coalesce(arab,'')) <> '' and btrim(coalesce(transliterasi,'')) <> '' and btrim(coalesce(transliterasi_en,'')) <> ''
 and btrim(coalesce(arti,'')) <> '' and btrim(coalesce(arti_en,'')) <> ''
 and btrim(coalesce(konteks,'')) <> '' and btrim(coalesce(konteks_en,'')) <> ''
 and jsonb_array_length(bukti_telaah) > 0 and ditelaah_pada is not null
 and btrim(coalesce(ditelaah_oleh,'')) <> '' and btrim(coalesce(catatan_telaah,'')) <> ''
 and coalesce(sumber->>'url','') ~ '^https://' and btrim(coalesce(sumber->>'derajat','')) <> '' and btrim(coalesce(sumber->>'derajat_en','')) <> ''
 ));
alter table public.doa_entries add constraint doa_duplicate_not_self check (duplicate_of is null or duplicate_of <> id);
alter function public.set_updated_at() set search_path = pg_catalog;
