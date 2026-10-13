-- Additive corpus-only migration: no existing rows deleted or access policies changed.
alter table public.doa_entries
  add column jenis_materi text not null default 'doa' check (jenis_materi in ('doa','dzikir','ayat_renungan')),
  add column status_verifikasi text not null default 'belum' check (status_verifikasi in ('belum','terverifikasi','ditahan')),
  add column bukti_telaah jsonb not null default '[]'::jsonb check (jsonb_typeof(bukti_telaah) = 'array'),
  add column ditelaah_pada timestamptz,
  add column duplicate_of text references public.doa_entries(id);
create index doa_entries_duplicate_of_idx on public.doa_entries(duplicate_of) where duplicate_of is not null;
create table public.dzikir_schedule (
  entry_id text not null references public.doa_entries(id) on delete cascade,
  waktu text not null check (waktu in ('pagi','petang')),
  urutan smallint not null check (urutan > 0),
  pengulangan smallint not null default 1 check (pengulangan between 1 and 1000),
  rujukan_waktu text not null,
  primary key (entry_id, waktu),
  unique (waktu, urutan)
);
create index dzikir_schedule_waktu_idx on public.dzikir_schedule(waktu, urutan);
alter table public.dzikir_schedule enable row level security;
-- Only schedules referring to already-public approved corpus entries are readable.
create policy dzikir_schedule_read on public.dzikir_schedule for select to anon, authenticated
using (exists (select 1 from public.doa_entries e where e.id=entry_id and e.status='disetujui'));
grant select on public.dzikir_schedule to anon, authenticated;
grant all on public.dzikir_schedule to service_role;
