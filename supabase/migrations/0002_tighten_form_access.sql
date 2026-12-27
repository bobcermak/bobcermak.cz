drop policy "leads — zápis z webu" on leads;
drop policy "messages — zápis z webu" on messages;

revoke execute on function rate_limit_record(text) from authenticated;
revoke execute on function github_snapshot_save(jsonb) from authenticated;

create or replace function rate_limit_record(p_ip text)
returns void
language plpgsql
security definer
set search_path from current
as $$
begin
  delete from rate_limit_hits where created_at < now() - interval '1 day';
  insert into rate_limit_hits (ip) values (p_ip);
end;
$$;