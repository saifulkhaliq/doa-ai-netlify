begin;
do $repair$
declare matched integer; changed integer;
begin
  select count(*) into matched from public.doa_entries
  where id in ('dzikir-pagi-2','quran-dua-2-255')
    and md5(arab) in ('ae9b3aa2a48460356748c7c4044f5bd2','8aa1eb2ea6ec1d7da98c12b23632235e');
  if matched <> 2 then raise exception 'Unexpected Ayat al-Kursi text; review before repair'; end if;
  update public.doa_entries
  set arab = replace(arab, 'ئَُودُهُۥ', 'يَـُٔودُهُۥ'),
      catatan_telaah = coalesce(catatan_telaah, '') || ' ' || 'Koreksi 17 Oktober 2026: memulihkan U+0640 TATWEEL pada يَـُٔودُهُۥ sesuai Tanzil Uthmani 1.1 QS 2:255. Audit sebelumnya mengabaikan tatweel sehingga meloloskan perbedaan ini; kini seluruh karakter kata dipertahankan.',
      bukti_telaah = coalesce(bukti_telaah, '[]'::jsonb) || jsonb_build_array(jsonb_build_object('url','https://tanzil.net/download/','catatan','Koreksi 17 Oktober 2026: memulihkan U+0640 TATWEEL pada يَـُٔودُهُۥ sesuai Tanzil Uthmani 1.1 QS 2:255. Audit sebelumnya mengabaikan tatweel sehingga meloloskan perbedaan ini; kini seluruh karakter kata dipertahankan.')),
      ditelaah_pada = now(),
      updated_at = now()
  where id in ('dzikir-pagi-2','quran-dua-2-255')
    and md5(arab) = 'ae9b3aa2a48460356748c7c4044f5bd2';
  get diagnostics changed = row_count;
  raise notice 'Restored canonical tatweel in % entries', changed;
end $repair$;
commit;
select id, md5(arab) as arab_md5, status,
       position('يَـُٔودُهُۥ' in arab) > 0 as canonical_word,
       position('ۥۥ' in arab) > 0 as duplicated_small_waw
from public.doa_entries where id in ('dzikir-pagi-2','quran-dua-2-255') order by id;