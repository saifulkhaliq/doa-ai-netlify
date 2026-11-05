-- A shared sliding window for every AI HTTP endpoint: ten accepted requests
-- in the preceding 60 seconds. Only HMAC keys and timestamps are persisted.
create table public.ai_request_limits (
  key text primary key check (key ~ '^[0-9a-f]{64}$'),
  request_times timestamptz[] not null default '{}'
    check (cardinality(request_times) <= 10),
  updated_at timestamptz not null default clock_timestamp()
);
create index ai_request_limits_updated_at_idx on public.ai_request_limits (updated_at);
alter table public.ai_request_limits enable row level security;
revoke all on public.ai_request_limits from public, anon, authenticated;
grant select, insert, update, delete on public.ai_request_limits to service_role;

create function public.consume_ai_rate_limit(p_key text)
returns table (allowed boolean, retry_after integer, remaining integer)
language plpgsql
security invoker
set search_path = ''
set lock_timeout = '2s'
set statement_timeout = '3s'
as $$
declare
  v_times timestamptz[];
  v_now timestamptz;
  v_allowed boolean;
  v_retry integer;
begin
  if p_key is null or p_key !~ '^[0-9a-f]{64}$' then
    raise exception 'Invalid rate limit key';
  end if;

  -- UPSERT holds the row lock until commit, including concurrent first use.
  insert into public.ai_request_limits as buckets (key)
  values (p_key)
  on conflict (key) do update set updated_at = clock_timestamp()
  returning buckets.request_times into v_times;

  -- Read the clock AFTER obtaining the lock, not at transaction start.
  v_now := clock_timestamp();
  select coalesce(array_agg(t order by t), '{}'::timestamptz[])
    into v_times from unnest(v_times) as t
    where t > v_now - interval '60 seconds';
  v_allowed := cardinality(v_times) < 10;
  if v_allowed then
    v_times := array_append(v_times, v_now);
    v_retry := 0;
  else
    v_retry := greatest(1, ceil(extract(epoch from (v_times[1] + interval '60 seconds' - v_now)))::integer);
  end if;
  -- Rejected attempts do not extend the window or consume another slot.
  update public.ai_request_limits
    set request_times = v_times, updated_at = v_now where key = p_key;

  -- Bounded opportunistic cleanup, with no waiting on other active buckets.
  delete from public.ai_request_limits as stale using (
    select key from public.ai_request_limits
    where updated_at < v_now - interval '10 minutes'
    order by updated_at limit 100 for update skip locked
  ) as expired where stale.key = expired.key;

  return query select v_allowed, v_retry, 10 - cardinality(v_times);
end;
$$;
revoke all on function public.consume_ai_rate_limit(text) from public, anon, authenticated;
grant execute on function public.consume_ai_rate_limit(text) to service_role;
comment on table public.ai_request_limits is
  'Server-only AI quota; HMAC IP keys, no raw IPs or situations. Idle rows cleaned on subsequent requests.';
