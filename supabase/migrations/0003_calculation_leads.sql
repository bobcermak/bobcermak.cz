alter table leads
  add column langs integer,
  add column care text,
  add column payment text,
  add column one_time integer,
  add column yearly_price integer,
  add column monthly integer,
  add column price_from boolean,
  add column savings jsonb,
  add column discount_found_at timestamptz,
  add column pricing_version text,
  add column owner_notified_at timestamptz,
  add column owner_retry_at timestamptz;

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
    and (langs is null or langs between 0 and 5)
    and (care is null or care in ('none', 'pece', 'obsah'))
    and (payment is null or payment in ('once', 'subscription'))
    and (one_time is null or one_time between 0 and 100000000)
    and (yearly_price is null or yearly_price between 0 and 100000000)
    and (monthly is null or monthly between 0 and 100000000)
    and (savings is null or (jsonb_typeof(savings) = 'array' and char_length(savings::text) <= 1000))
    and (discount_found_at is null or discount_found_at between '2026-01-01T00:00:00Z' and now() + interval '1 day')
    and (pricing_version is null or char_length(pricing_version) between 1 and 20)
    and owner_notified_at is null
    and owner_retry_at is null
  );