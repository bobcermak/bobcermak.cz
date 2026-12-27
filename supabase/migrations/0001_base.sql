create table github_snapshot (
  id smallint not null default 1,
  data jsonb not null,
  updated_at timestamptz not null default now(),
  constraint github_snapshot_pkey primary key (id),
  constraint github_snapshot_singleton check (id = 1)
);
alter table github_snapshot enable row level security;
revoke all on github_snapshot from public, anon, authenticated;
grant all on github_snapshot to service_role;
grant select on github_snapshot to anon, authenticated;

create table leads (
  id uuid not null default gen_random_uuid(),
  created_at timestamptz not null default now(),
  source text not null default 'kalkulacka',
  email text not null,
  name text,
  project_type text not null,
  pages integer not null,
  extras text[] not null default '{}',
  rush boolean not null default false,
  yearly boolean not null default false,
  price_label text not null,
  price_low integer not null,
  status text not null default 'new',
  constraint leads_pkey primary key (id)
);
alter table leads enable row level security;
revoke all on leads from public, anon, authenticated;
grant all on leads to service_role;
grant insert on leads to anon;

create table messages (
  id uuid not null default gen_random_uuid(),
  created_at timestamptz not null default now(),
  source text not null default 'dotazy',
  name text,
  email text not null,
  topic text not null,
  message text not null,
  status text not null default 'new',
  constraint messages_pkey primary key (id)
);
alter table messages enable row level security;
revoke all on messages from public, anon, authenticated;
grant all on messages to service_role;
grant insert on messages to anon;

create table rate_limit_hits (
  id bigint not null generated always as identity,
  ip text not null,
  created_at timestamptz not null default now(),
  constraint rate_limit_hits_pkey primary key (id)
);
alter table rate_limit_hits enable row level security;
revoke all on rate_limit_hits from public, anon, authenticated;
grant all on rate_limit_hits to service_role;
grant all on sequence rate_limit_hits_id_seq to anon, authenticated, service_role;

create table site_settings (
  id smallint not null default 1,
  hero_eyebrow text not null default 'K dispozici pro nové projekty',
  hero_available boolean not null default true,
  promo_enabled boolean not null default true,
  promo_eyebrow text not null default 'Prvních 5 zájemců',
  promo_title_before text not null default 'Dalších',
  promo_title_highlight text not null default '10 %',
  promo_title_after text not null default 'k ceně, ve které už sleva je.',
  promo_lead text not null default 'Napiš mi přes formulář a slevu ti uplatním. Platí pro prvních pět zájemců.',
  promo_cta text not null default 'Uplatnit slevu',
  promo_delay_ms integer not null default 3000,
  promo_claim_label text not null default 'Sleva 10 % pro prvních 5 zájemců',
  promo_claim_note text not null default 'Nárok mám uplatněný — připomenu ho v nabídce.',
  promo_subject_tag text not null default 'sleva 10 %',
  updated_at timestamptz not null default now(),
  constraint site_settings_pkey primary key (id),
  constraint site_settings_singleton check (id = 1)
);
alter table site_settings enable row level security;
revoke all on site_settings from public, anon, authenticated;
grant all on site_settings to service_role;
grant select on site_settings to anon, authenticated;

create index leads_created_at_idx on leads (created_at desc);
create index messages_created_at_idx on messages (created_at desc);
create index rate_limit_hits_ip_created_at_idx on rate_limit_hits (ip, created_at desc);

create policy "anon insert leads" on leads for insert to anon
  with check ((source = 'kalkulacka'::text) AND (status = 'new'::text) AND (project_type = ANY (ARRAY['static'::text, 'admin'::text, 'system'::text, 'app'::text])) AND ((char_length(email) >= 5) AND (char_length(email) <= 200)) AND (char_length(COALESCE(name, ''::text)) <= 100) AND ((pages >= 1) AND (pages <= 12)) AND (price_low >= 0) AND (COALESCE(array_length(extras, 1), 0) <= 20));

create policy "leads — zápis z webu" on leads for insert to anon
  with check (true);

create policy "anon insert messages" on messages for insert to anon
  with check ((source = 'dotazy'::text) AND (status = 'new'::text) AND (topic = ANY (ARRAY['Spolupráce'::text, 'Projekt na míru'::text, 'Konzultace'::text, 'Dotaz'::text, 'Něco jiného'::text])) AND ((char_length(email) >= 5) AND (char_length(email) <= 200)) AND (char_length(COALESCE(name, ''::text)) <= 100) AND ((char_length(message) >= 1) AND (char_length(message) <= 2000)));

create policy "messages — zápis z webu" on messages for insert to anon
  with check (true);

create policy "anon may count attempts" on rate_limit_hits for select to anon
  using (true);

create policy "anon may record attempts" on rate_limit_hits for insert to anon
  with check (true);

create policy "site_settings — veřejné čtení" on site_settings for select to anon, authenticated
  using (true);

create policy "github_snapshot — veřejné čtení" on github_snapshot for select to anon, authenticated
  using (true);

create function github_snapshot_save(p_data jsonb)
returns void
language plpgsql
security definer
set search_path from current
as $$
begin
  insert into github_snapshot (id, data, updated_at)
  values (1, p_data, now())
  on conflict (id) do update
    set data = excluded.data,
        updated_at = now();
end;
$$;
revoke execute on function github_snapshot_save(jsonb) from public;
grant execute on function github_snapshot_save(jsonb) to anon, authenticated, service_role;

create function rate_limit_check(p_ip text, p_window_ms integer, p_max integer)
returns boolean
language plpgsql
security definer
set search_path from current
as $$
declare
  hits integer;
begin
  select count(*) into hits
  from rate_limit_hits
  where ip = p_ip
    and created_at >= now() - (p_window_ms * interval '1 millisecond');
  return hits >= p_max;
end;
$$;
revoke execute on function rate_limit_check(text,integer,integer) from public;
grant execute on function rate_limit_check(text,integer,integer) to anon, authenticated, service_role;

create function rate_limit_record(p_ip text)
returns void
language plpgsql
security definer
set search_path from current
as $$
begin
  insert into rate_limit_hits (ip) values (p_ip);
end;
$$;
revoke execute on function rate_limit_record(text) from public;
grant execute on function rate_limit_record(text) to anon, authenticated, service_role;

create function site_settings_touch()
returns trigger
language plpgsql
set search_path from current
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

grant execute on function site_settings_touch() to anon, authenticated, service_role;

create trigger site_settings_touch before update on site_settings
  for each row execute function site_settings_touch();