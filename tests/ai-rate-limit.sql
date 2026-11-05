-- Run on the migrated Supabase database. Everything rolls back, including
-- opportunistic cleanup, so existing visitor quotas are not changed.
begin;
set local role service_role;
do $$
declare
  k text := encode(extensions.gen_random_bytes(32), 'hex');
  k2 text := encode(extensions.gen_random_bytes(32), 'hex');
  r record;
begin
  for i in 1..10 loop
    select * into r from public.consume_ai_rate_limit(k);
    assert r.allowed and r.remaining = 10-i and r.retry_after = 0;
  end loop;
  select * into r from public.consume_ai_rate_limit(k);
  assert not r.allowed and r.remaining = 0 and r.retry_after between 1 and 60;
  select * into r from public.consume_ai_rate_limit(k2);
  assert r.allowed and r.remaining = 9, 'Different IPs need separate quotas';

  -- Expiry releases slots without resetting another IP's quota.
  update public.ai_request_limits set request_times = array_fill(clock_timestamp()-interval '61 seconds', array[10]) where key=k;
  select * into r from public.consume_ai_rate_limit(k);
  assert r.allowed and r.remaining = 9, 'Expired timestamps must be pruned';
  -- A sliding window must carry recent requests across minute boundaries.
  update public.ai_request_limits set request_times = array_fill(clock_timestamp()-interval '30 seconds', array[9]) where key=k;
  select * into r from public.consume_ai_rate_limit(k);
  assert r.allowed and r.remaining = 0;
  select * into r from public.consume_ai_rate_limit(k);
  assert not r.allowed and r.retry_after between 1 and 30;
  assert not has_function_privilege('anon','public.consume_ai_rate_limit(text)','EXECUTE');
  assert not has_function_privilege('authenticated','public.consume_ai_rate_limit(text)','EXECUTE');
  assert has_function_privilege('service_role','public.consume_ai_rate_limit(text)','EXECUTE');
  assert not has_table_privilege('anon','public.ai_request_limits','SELECT');
  assert not has_table_privilege('authenticated','public.ai_request_limits','UPDATE');
end;
$$;
rollback;
