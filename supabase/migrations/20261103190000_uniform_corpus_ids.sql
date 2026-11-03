BEGIN;

SET LOCAL lock_timeout = '5s';
LOCK TABLE public.doa_entries, public.dzikir_schedule IN ACCESS EXCLUSIVE MODE;

ALTER TABLE public.doa_entries ADD COLUMN legacy_id text UNIQUE;

CREATE TEMP TABLE corpus_id_map (
  old_id text PRIMARY KEY,
  new_id text NOT NULL UNIQUE
) ON COMMIT DROP;

INSERT INTO corpus_id_map (old_id, new_id)
SELECT id, CASE WHEN id ~ '^doa-[0-9a-f]{32}$' THEN id ELSE 'doa-' || md5('doa-ai:' || id) END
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
    legacy_id = NULLIF(mapping.old_id, mapping.new_id),
    duplicate_of = parent.new_id
FROM corpus_id_map AS mapping
JOIN public.doa_entries AS original ON original.id = mapping.old_id
LEFT JOIN corpus_id_map AS parent ON parent.old_id = original.duplicate_of
WHERE entry.id = mapping.old_id
  AND (mapping.old_id <> mapping.new_id OR entry.duplicate_of IS DISTINCT FROM parent.new_id);

ALTER TABLE public.doa_entries ENABLE TRIGGER trg_doa_entries_updated_at;
ALTER TABLE public.doa_entries
  ADD CONSTRAINT doa_entries_duplicate_of_fkey FOREIGN KEY (duplicate_of) REFERENCES public.doa_entries (id),
  ADD CONSTRAINT doa_entries_canonical_id_check CHECK (id ~ '^doa-[0-9a-f]{32}$'),
  ALTER COLUMN id SET DEFAULT ('doa-' || replace(gen_random_uuid()::text, '-', ''));
ALTER TABLE public.dzikir_schedule
  ADD CONSTRAINT dzikir_schedule_entry_id_fkey FOREIGN KEY (entry_id) REFERENCES public.doa_entries (id) ON DELETE CASCADE;

NOTIFY pgrst, 'reload schema';

COMMIT;
