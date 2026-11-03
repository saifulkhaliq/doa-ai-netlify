create table public.ai_provider_priority (
  singleton boolean primary key default true check (singleton),
  slots smallint[] not null check (
    cardinality(slots) between 1 and 3
    and slots <@ array[1, 2, 3]::smallint[]
    and cardinality(array_positions(slots, 1::smallint)) <= 1
    and cardinality(array_positions(slots, 2::smallint)) <= 1
    and cardinality(array_positions(slots, 3::smallint)) <= 1
  )
);

alter table public.ai_provider_priority enable row level security;
revoke all on public.ai_provider_priority from public, anon, authenticated;
grant select, update on public.ai_provider_priority to service_role;

insert into public.ai_provider_priority (slots) values (array[1, 2, 3]::smallint[]);
notify pgrst, 'reload schema';
