alter table public.doa_entries add column slug_en text unique;
alter table public.doa_entries add constraint doa_entries_slug_en_format
check (slug_en is null or (length(slug_en) <= 79 and slug_en ~ '^[a-z0-9]+(-[a-z0-9]+)*$'));

create function public.assign_english_prayer_slug() returns trigger
language plpgsql security invoker set search_path = '' as $$
declare base text; candidate text; suffix integer := 2;
begin
  if TG_OP = 'UPDATE' and OLD.slug_en is not null then
    NEW.slug_en := OLD.slug_en;
    return NEW;
  end if;
  perform pg_advisory_xact_lock(214125, 1);
  base := trim(both '-' from left(regexp_replace(lower(NEW.judul_en), '[^a-z0-9]+', '-', 'g'), 64));
  if base is null or base = '' then base := 'prayer'; end if;
  candidate := base;
  while exists(select 1 from public.doa_entries where slug_en = candidate or slug = candidate or id = candidate or legacy_id = candidate or previous_id = candidate) loop
    candidate := base || '-' || suffix;
    suffix := suffix + 1;
  end loop;
  NEW.slug_en := candidate;
  return NEW;
end;
$$;
create trigger trg_doa_entries_english_slug before insert or update on public.doa_entries
for each row execute function public.assign_english_prayer_slug();

-- Preserve editorial timestamps during the URL-only backfill.
alter table public.doa_entries disable trigger trg_doa_entries_updated_at;
do $$ declare item record; begin
  for item in select id from public.doa_entries order by created_at, id loop
    update public.doa_entries set slug_en = null where id = item.id;
  end loop;
end $$;
alter table public.doa_entries enable trigger trg_doa_entries_updated_at;
alter table public.doa_entries alter column slug_en set not null;

