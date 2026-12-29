# Testování a zkušební prostředí

Pokrývá, jak se pozná ostrý web od zkoušek, kam zkoušky zapisují a posílají e-maily a čím se web testuje. Samotné odeslání poptávky popisuje [inquiries.md](inquiries.md), kontroly podle druhu změny `docs/TASKS.md`.

Stav: platí. Vazby: D-040, D-041.
Kód: `lib/env.ts`, `next.config.ts`, `supabase/`, `scripts/`, `tests/`, `vitest.config.mts`, `playwright*.config.ts`. Požadavky: FR-031.

## Prostředí

Web běží vždy v jednom ze dvou prostředí. Rozhodne se při buildu v `next.config.ts` podle proměnné `CONTEXT`, kterou nastavuje Netlify, a hodnota se zapíše do buildu jako `APP_ENV`.

| Kde web běží | `CONTEXT` | `APP_ENV` |
|---|---|---|
| živý web | `production` | `production` |
| větev, náhled pull requestu | `branch-deploy`, `deploy-preview` | `test` |
| počítač, GitHub, cokoli jiného | jiná nebo chybí | `test` |

- Ručně se nic nepřepíná. Celý kód čte prostředí z jednoho místa (`lib/env.ts`, přímo `process.env.APP_ENV`), nikdy z `CONTEXT` ani z `NODE_ENV`. Výjimka je plánovaná funkce `lead-retry`: běží mimo build webu, proto prostředí pozná z `context.deploy.context` a `APP_ENV` si nastaví sama.
- Když build běží na Netlify a `CONTEXT` chybí nebo má neznámou hodnotu, skončí chybou a zůstane předchozí nasazení.
- Každá stránka nese značku `<meta name="app-env">` s hodnotou `production` nebo `test`. Po každém nasazení živého webu se podle ní ověří, že běží jako `production`.

## Zkušební databáze

Oba druhy prostředí používají stejný projekt Supabase, ale jiné schéma: `production` čte a zapisuje `public`, `test` schéma `test`.

- `test` má stejné tabulky, funkce, práva a pravidla přístupu, jaké používá web: `leads`, `messages`, `site_settings`, `github_snapshot`, `rate_limit_check`, `rate_limit_record`, `github_snapshot_save` a tabulky pod nimi. Funkce ve schématu `test` pracují jen s tabulkami v `test`. Triggery a webhooky, které posílají data ven, se do `test` nepřenášejí.
- Data se nekopírují. `site_settings` dostane jeden řádek s texty, takže nové texty akce jdou vyzkoušet bez vlivu na živý web.
- Schéma volí klient Supabase (`db.schema`). Čtení `site_settings` přes `fetch` a udržovací funkce posílají hlavičku `Accept-Profile` vždy, i pro `public`. Bez ní Supabase použije první zpřístupněné schéma, proto v seznamu zůstává první `public`.
- Udržovací funkce Supabase čte dál `public` a běží jen na produkčním nasazení tohoto repa. Živý web se nasazuje z větve `production`. Dočasná stránka o rekonstrukci je její součástí, takže funkce běží dál.
- Zkušební řádky maže Bob podle potřeby, do zkoušek se nepíšou údaje skutečných zákazníků.

### Změny databáze

Každá změna je jeden soubor v `supabase/migrations/`. Stejný soubor se pustí nejdřív pro `test` a po ověření na náhledu pro `public`. Každé spuštění schvaluje Bob a pouští ho v Supabase sám.

- SQL ke spuštění skládá `node scripts/migration-sql.mjs <test|public> <soubor>`. Vypíše jednu transakci, která nastaví schéma (`set local search_path`), pustí soubor a zapíše ho jako provedený. Skončí chybou, když soubor už proběhl, chybí předchozí nebo se cestou poškodila čeština.
- Schéma `test` i jeho výchozí práva zakládá tento skript, v souborech migrací nejsou. Nová tabulka má proto v `test` stejná výchozí práva jako v `public`.
- V souboru nejsou názvy schémat. Funkce mají `set search_path from current`, takže si schéma zapamatují.
- Každé schéma má tabulku `schema_migrations` se seznamem provedených souborů. Veřejný klíč ji nepřečte.
- Výchozí struktura je první soubor. Vzniká z dnešního `public` včetně práv, RLS, omezení, indexů a těl funkcí a pouští se jen pro `test`. V `public` se jen zapíše jako provedená (`--record`). Tabulka `keepalive` v ní není, používá ji jen udržovací funkce.
- Texty pro `test` jsou v `supabase/seed/test_site_settings.sql`.
- `supabase db push` se nepoužívá, neumí pustit stejný soubor pro dvě schémata.
- Soubory neobsahují data ani klíče. Repo je veřejné, proto je před commitem projde `supabase-expert`, hlavně práva a pravidla přístupu.

## Zkušební e-maily

V prostředí `test` každý e-mail projde jedním místem (`sendEmail`), které:

1. změní příjemce na `LEAD_TO_EMAIL`,
2. odstraní skrytou kopii a adresu pro odpověď,
3. předmět změní na `[ZKOUŠKA] <předmět> (pro <původní adresa>)`.

Bob tak dostane verzi pro zákazníka i pro sebe a nikomu cizímu nic neodejde. Když `LEAD_TO_EMAIL` chybí, nepošle se nic.

Všechny e-maily najednou pošle do vybrané schránky `node scripts/send-test-emails.mjs` ([emails.md](emails.md#zkouška-ve-schránkách)).

## Automatické testy

| Druh | Nástroj | Co ověřuje |
|---|---|---|
| výpočty, serverové akce a plánovaná funkce | Vitest | cenu, limity, uložení, odeslání a opakované odeslání e-mailů |
| migrace | Vitest a PGlite (Postgres v paměti) | stejnou strukturu a práva obou schémat, funkce jen ve svém schématu |
| průchod webem | Playwright | hlavní cesty na 390 a 1440 px v Chromu |
| ostrý build | Playwright | jedno odeslání z buildu s `CONTEXT=production` a kontrolní adresu `/api/health/leads` |
| náhled na Netlify | Playwright | načtení stránek a jedno odeslání z každého formuláře |

Hlavní cesty: odeslání kalkulace, odeslání dotazu, chybně vyplněné pole, odmítnutý zápis, odmítnutý e-mail, dvojí kliknutí na odeslání.

- Průchod běží proti sestavenému webu. Supabase a Resend nahrazuje místní server, který požadavky zapíše a umí na pokyn odmítnout zápis nebo e-mail. Web se na něj přesměruje přes `SUPABASE_URL` a `RESEND_BASE_URL`, kód webu se kvůli testům nemění.
- Testy samy nastaví všechny proměnné, které web čte. Klíče z `.env.local` se nepoužijí, ty nepotřebné se nastaví na prázdné.
- Před spuštěním se ověří, že obě adresy vedou na `127.0.0.1`. Jinak testy skončí chybou dřív, než se web spustí.
- Pořadí: místní server, kontrola adres, smazání uložených odpovědí z minula (`.next/cache/fetch-cache`), build, start webu, testy. Stránky čtou nastavení už při buildu, proto musí server běžet před ním.
- Chování, když Supabase nebo Resend neodpoví vůbec, dnes web neřeší. U kalkulace to určuje [inquiries.md](inquiries.md#odeslání-kalkulace) a testy vzniknou v T-011 a T-040.
- Safari a Firefox se přidávají až v kontrole před spuštěním (T-055).
- Snímky obrazovek se ukládají jen k prohlédnutí, neporovnávají se automaticky.
- Build stahuje písma od Googlu a při výpadku spojení spadne. Pak stačí pustit testy znovu.
- Testy se neopakují samy. Test, který projde jen někdy, je chyba k opravě.

Příkazy: `npm test` (výpočty, akce a migrace), `npm run test:e2e` (ostrý build a průchod webem), `npm run test:preview` (náhled, adresa v `PREVIEW_URL`). Testy se pouštějí jen na počítači, po změně kódu na konci úkolu.

`test:e2e` přepíše `.next` buildem proti místnímu serveru, proto je před `npm start` potřeba `npm run build`. Ostrý build se zkouší jako první a po zkoušce se zneplatní, aby ho nešlo omylem spustit proti ostrým datům.

## Testy prostředí

- Vitest ověří volbu schématu a příjemce e-mailů v obou prostředích.
- Migrace se zkoušejí nad kopií struktury ostrého schématu v `tests/support/publicSchema.sql`. Skutečnou databázi testy nevolají.
- Kontrola ostrého buildu: jedno odeslání z buildu s `CONTEXT=production` proti místnímu serveru. Ověří schéma `public`, původního příjemce a předmět bez `[ZKOUŠKA]`.
- Proti náhledu na Netlify jde pustit malá samostatná sada: stránky se načtou a z každého formuláře odejde nejvýš jedno odeslání. Okno akce se při vyplňování skrývá. Uložení v databázi zkontroluje Bob. Sada se spustí jen na webu, jehož `app-env` je `test`, jinak skončí chybou před prvním odesláním.

## Chyby a výpadky

| Situace | Co se stane |
|---|---|
| ostrý web se omylem sestaví jako `test` | poptávky se uloží do `test` a oba e-maily dojdou Bobovi s `[ZKOUŠKA]`, zákazník potvrzení nedostane. Odhalí to značka `app-env` po nasazení |
| náhled se omylem sestaví jako `production` | zapisuje do ostrých tabulek jako dnes, automatické testy se proti němu odmítnou spustit |
| schéma `test` chybí nebo není zpřístupněné | zápis selže, e-mail Bobovi dojde, důvod je v logu |
| testy nenajdou volný port | skončí chybou, nepoužijí cizí běžící web |

## Konfigurace

Náhled větve `redesign` vyžaduje zapnuté Branch deploys na Netlify. Bob ho zatím nechce, zapne a ověří se v T-061. Do té doby se zkouší z počítače: `npm run build`, `npm start` a `npm run test:preview` s `PREVIEW_URL` na místní adresu. Tahle zkouška zapisuje do skutečného schématu `test` a posílá e-maily Bobovi. V Supabase musí být `test` mezi zpřístupněnými schématy až za `public` (Data API → Exposed schemas). Po změně se zkontroluje, že živý web dál ukazuje své texty. Proměnné popisuje [inquiries.md](inquiries.md#konfigurace).