alter table messages
  add column phone text,
  add column call_window text,
  add column call_at timestamptz,
  alter column email drop not null;

alter policy "anon insert messages" on messages
  with check (
    source in ('dotazy', 'hovor')
    and status = 'new'
    and topic in ('Spolupráce', 'Projekt na míru', 'Konzultace', 'Dotaz', 'Něco jiného')
    and (email is not null or phone is not null)
    and (email is null or (char_length(email) between 5 and 200 and email ~ '^[^@[:space:]]+@[^@[:space:]]+[.][^@[:space:]]+$'))
    and (phone is null or phone ~ '^[+][1-9][0-9]{5,14}$')
    and char_length(coalesce(name, '')) <= 100
    and char_length(message) between 1 and 2000
    and (call_window is null or call_window in ('odpoledne', 'vecer', 'kdykoliv'))
    and (call_at is null or call_at between now() and now() + interval '15 days')
    and (source <> 'hovor' or (phone is not null and call_at is not null))
  );