alter table leads add column note text;

alter policy "anon insert leads" on leads
  with check (
    source = 'kalkulacka'
    and status = 'new'
    and project_type in ('static', 'admin', 'system', 'app', 'start', 'byznys', 'none')
    and char_length(email) between 5 and 200
    and char_length(coalesce(name, '')) <= 100
    and pages between 1 and 12
    and price_low >= 0
    and cardinality(extras) <= 40
    and char_length(array_to_string(extras, ',')) <= 1000
    and char_length(coalesce(price_label, '')) <= 200
    and (langs is null or langs between 0 and 5)
    and (care is null or care in ('none', 'pece', 'obsah'))
    and (payment is null or payment in ('once', 'subscription'))
    and (one_time is null or one_time between 0 and 100000000)
    and (yearly_price is null or yearly_price between 0 and 100000000)
    and (monthly is null or monthly between 0 and 100000000)
    and (savings is null or (jsonb_typeof(savings) = 'array' and char_length(savings::text) <= 1000
      and not jsonb_path_exists(savings, '$[*] ? (@.type() != "object")')))
    and (discount_found_at is null or discount_found_at between '2026-01-01T00:00:00Z' and now() + interval '1 day')
    and (pricing_version is null or char_length(pricing_version) between 1 and 20)
    and created_at between now() - interval '5 minutes' and now() + interval '5 minutes'
    and (note is null or char_length(note) between 1 and 1000)
    and owner_notified_at is null
    and owner_retry_at is null
  );

drop function lead_retry_claim(text);

create function lead_retry_claim(p_key text)
returns table (
  id uuid,
  created_at timestamptz,
  email text,
  project_type text,
  pages integer,
  extras text[],
  langs integer,
  care text,
  payment text,
  rush boolean,
  one_time integer,
  yearly_price integer,
  monthly integer,
  price_from boolean,
  savings jsonb,
  discount_found_at timestamptz,
  note text
)
language plpgsql
security definer
set search_path from current
as $$
begin
  if not exists (select 1 from lead_retry_key k where k.key_hash = sha256(convert_to(p_key, 'UTF8'))) then
    raise exception 'Invalid key' using errcode = '42501';
  end if;
  return query
  with picked as (
    select l.id, l.owner_retry_at as tried_at
    from leads l
    where l.owner_notified_at is null
      and l.pricing_version is not null
      and l.created_at < now() - interval '5 minutes'
      and (l.owner_retry_at is null or l.owner_retry_at < now() - interval '10 minutes')
    order by l.owner_retry_at nulls first, l.created_at
    limit 10
    for update skip locked
  ), claimed as (
    update leads l set owner_retry_at = now()
    from picked p
    where l.id = p.id
    returning l.*, p.tried_at
  )
  select c.id, c.created_at, c.email, c.project_type, c.pages, c.extras, c.langs, c.care, c.payment, c.rush,
    c.one_time, c.yearly_price, c.monthly, c.price_from, c.savings, c.discount_found_at, c.note
  from claimed c
  order by c.tried_at nulls first, c.created_at;
end;
$$;
revoke execute on function lead_retry_claim(text) from public, authenticated, service_role;
grant execute on function lead_retry_claim(text) to anon;