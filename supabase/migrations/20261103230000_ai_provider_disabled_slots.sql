alter table public.ai_provider_priority
  add column disabled_slots smallint[] not null default '{}'
  check (disabled_slots <@ array[1, 2, 3]::smallint[]);
notify pgrst, 'reload schema';
