BEGIN;

SET LOCAL lock_timeout = '5s';
LOCK TABLE public.doa_entries, public.dzikir_schedule IN ACCESS EXCLUSIVE MODE;

ALTER TABLE public.doa_entries ADD COLUMN previous_id text UNIQUE, ADD COLUMN slug text UNIQUE;
ALTER TABLE public.doa_entries DROP CONSTRAINT doa_entries_canonical_id_check;

CREATE TEMP TABLE corpus_id_map (
  old_id text PRIMARY KEY,
  new_id text NOT NULL UNIQUE
) ON COMMIT DROP;

INSERT INTO corpus_id_map (old_id, new_id)
SELECT id, left(id, 20)
FROM public.doa_entries;

ALTER TABLE public.doa_entries DROP CONSTRAINT doa_entries_duplicate_of_fkey;
ALTER TABLE public.dzikir_schedule DROP CONSTRAINT dzikir_schedule_entry_id_fkey;
ALTER TABLE public.doa_entries DISABLE TRIGGER trg_doa_entries_updated_at;

UPDATE public.dzikir_schedule AS schedule
SET entry_id = mapping.new_id
FROM corpus_id_map AS mapping
WHERE schedule.entry_id = mapping.old_id AND mapping.old_id <> mapping.new_id;

UPDATE public.doa_entries AS entry
SET id = mapping.new_id,
    previous_id = mapping.old_id,
    duplicate_of = parent.new_id
FROM corpus_id_map AS mapping
JOIN public.doa_entries AS original ON original.id = mapping.old_id
LEFT JOIN corpus_id_map AS parent ON parent.old_id = original.duplicate_of
WHERE entry.id = mapping.old_id
  AND (mapping.old_id <> mapping.new_id OR entry.duplicate_of IS DISTINCT FROM parent.new_id);

ALTER TABLE public.doa_entries
  ADD CONSTRAINT doa_entries_duplicate_of_fkey FOREIGN KEY (duplicate_of) REFERENCES public.doa_entries (id),
  ADD CONSTRAINT doa_entries_canonical_id_check CHECK (id ~ '^doa-[0-9a-f]{16}$'),
  ALTER COLUMN id SET DEFAULT ('doa-' || left(replace(gen_random_uuid()::text, '-', ''), 16));
ALTER TABLE public.dzikir_schedule
  ADD CONSTRAINT dzikir_schedule_entry_id_fkey FOREIGN KEY (entry_id) REFERENCES public.doa_entries (id) ON DELETE CASCADE;

CREATE FUNCTION public.assign_corpus_url()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
DECLARE
  base text;
  candidate text;
  suffix integer := 2;
BEGIN
  IF TG_OP = 'INSERT' AND NEW.id ~ '^doa-[0-9a-f]{32}$' THEN
    NEW.previous_id := NEW.id;
    NEW.id := left(NEW.id, 20);
  END IF;

  IF TG_OP = 'UPDATE' THEN
    NEW.slug := OLD.slug;
  ELSE
    NEW.slug := NULL;
  END IF;

  IF NEW.slug IS NULL AND NEW.status = 'disetujui' THEN
    PERFORM pg_advisory_xact_lock(214125, 1);
    base := trim(BOTH '-' FROM left(regexp_replace(lower(NEW.judul), '[^a-z0-9]+', '-', 'g'), 64));
    IF base IS NULL OR base = '' OR base ~ '^doa-[0-9a-f]{16}([0-9a-f]{16})?$' THEN
      base := 'bacaan-' || NEW.id;
    END IF;
    candidate := base;
    WHILE candidate = 'quran-dua-21-85' OR EXISTS (
      SELECT 1 FROM public.doa_entries
      WHERE slug = candidate OR legacy_id = candidate OR previous_id = candidate
    ) LOOP
      candidate := base || '-' || suffix;
      suffix := suffix + 1;
    END LOOP;
    NEW.slug := candidate;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_doa_entries_assign_url
BEFORE INSERT OR UPDATE OF status, slug ON public.doa_entries
FOR EACH ROW EXECUTE FUNCTION public.assign_corpus_url();

UPDATE public.doa_entries SET slug = NULL WHERE status = 'disetujui';
ALTER TABLE public.doa_entries ENABLE TRIGGER trg_doa_entries_updated_at;

ALTER TABLE public.doa_entries
  ADD CONSTRAINT doa_entries_slug_check CHECK (
    (status <> 'disetujui' OR slug IS NOT NULL)
    AND (slug IS NULL OR slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$')
  );

NOTIFY pgrst, 'reload schema';

COMMIT;
