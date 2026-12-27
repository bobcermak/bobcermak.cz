create role anon nologin;
create role authenticated nologin;
create role service_role nologin bypassrls;
grant usage on schema public to anon, authenticated, service_role;
alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
alter default privileges in schema public grant all on functions to anon, authenticated, service_role;
alter default privileges in schema public grant all on sequences to anon, authenticated, service_role;

create table public.github_snapshot (
  id smallint not null default 1,
  data jsonb not null,
  updated_at timestamptz not null default now(),
  constraint github_snapshot_pkey primary key (id),
  constraint github_snapshot_singleton check (id = 1)
);
alter table public.github_snapshot enable row level security;
revoke all on public.github_snapshot from anon, authenticated;
grant select on public.github_snapshot to anon;
grant select on public.github_snapshot to authenticated;

create table public.keepalive (
  id integer not null default 1,
  pinged_at timestamptz default now(),
  constraint keepalive_pkey primary key (id)
);
alter table public.keepalive enable row level security;

create table public.leads (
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
alter table public.leads enable row level security;
revoke all on public.leads from anon, authenticated;
grant insert on public.leads to anon;

create table public.messages (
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
alter table public.messages enable row level security;
revoke all on public.messages from anon, authenticated;
grant insert on public.messages to anon;

create table public.rate_limit_hits (
  id bigint not null generated always as identity,
  ip text not null,
  created_at timestamptz not null default now(),
  constraint rate_limit_hits_pkey primary key (id)
);
alter table public.rate_limit_hits enable row level security;
revoke all on public.rate_limit_hits from anon, authenticated;

create table public.site_settings (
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
alter table public.site_settings enable row level security;
revoke all on public.site_settings from anon, authenticated;
grant select on public.site_settings to anon;
grant select on public.site_settings to authenticated;

create index leads_created_at_idx on public.leads (created_at desc);
create index messages_created_at_idx on public.messages (created_at desc);
create index rate_limit_hits_ip_created_at_idx on public.rate_limit_hits (ip, created_at desc);

create policy "anon insert leads" on public.leads for insert to anon with check (((source = 'kalkulacka'::text) AND (status = 'new'::text) AND (project_type = ANY (ARRAY['static'::text, 'admin'::text, 'system'::text, 'app'::text])) AND ((char_length(email) >= 5) AND (char_length(email) <= 200)) AND (char_length(COALESCE(name, ''::text)) <= 100) AND ((pages >= 1) AND (pages <= 12)) AND (price_low >= 0) AND (COALESCE(array_length(extras, 1), 0) <= 20)));

create policy "leads — zápis z webu" on public.leads for insert to anon with check (true);

create policy "anon insert messages" on public.messages for insert to anon with check (((source = 'dotazy'::text) AND (status = 'new'::text) AND (topic = ANY (ARRAY['Spolupráce'::text, 'Projekt na míru'::text, 'Konzultace'::text, 'Dotaz'::text, 'Něco jiného'::text])) AND ((char_length(email) >= 5) AND (char_length(email) <= 200)) AND (char_length(COALESCE(name, ''::text)) <= 100) AND ((char_length(message) >= 1) AND (char_length(message) <= 2000))));

create policy "messages — zápis z webu" on public.messages for insert to anon with check (true);

create policy "anon may count attempts" on public.rate_limit_hits for select to anon using (true);

create policy "anon may record attempts" on public.rate_limit_hits for insert to anon with check (true);

create policy "site_settings — veřejné čtení" on public.site_settings for select to anon, authenticated using (true);

create policy "github_snapshot — veřejné čtení" on public.github_snapshot for select to anon, authenticated using (true);

create policy "public read" on public.keepalive for select to public using (true);

CREATE OR REPLACE FUNCTION public.github_snapshot_save(p_data jsonb)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
  insert into public.github_snapshot (id, data, updated_at)
  values (1, p_data, now())
  on conflict (id) do update
    set data = excluded.data,
        updated_at = now();
end;
$function$;
revoke execute on function public.github_snapshot_save(jsonb) from public;

CREATE OR REPLACE FUNCTION public.rate_limit_check(p_ip text, p_window_ms integer, p_max integer)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  hits integer;
begin
  select count(*) into hits
  from public.rate_limit_hits
  where ip = p_ip
    and created_at >= now() - (p_window_ms * interval '1 millisecond');
  return hits >= p_max;
end;
$function$;
revoke execute on function public.rate_limit_check(text,integer,integer) from public;

CREATE OR REPLACE FUNCTION public.rate_limit_record(p_ip text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
  insert into public.rate_limit_hits (ip) values (p_ip);
end;
$function$;
revoke execute on function public.rate_limit_record(text) from public;

CREATE OR REPLACE FUNCTION public.site_settings_touch()
 RETURNS trigger
 LANGUAGE plpgsql
AS $function$
begin
  new.updated_at := now();
  return new;
end;
$function$;

CREATE TRIGGER site_settings_touch BEFORE UPDATE ON public.site_settings FOR EACH ROW EXECUTE FUNCTION public.site_settings_touch();