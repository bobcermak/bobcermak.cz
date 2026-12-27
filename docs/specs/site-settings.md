# Nastavení webu a souhlas

Pokrývá texty měněné bez nasazení, vyskakovací akci, souhlas s cookies a analytiku.

Stav: platí.
Kód: `contexts/`, `components/overlays/`, `components/analytics/`, `lib/services/supabase/queries/siteSettings.ts`, `types/siteSettings.ts`, `types/promo.ts`.

## Jak funguje

- **Nastavení:** layout načte řádek `id = 1` z tabulky `site_settings` ve schématu podle prostředí ([testing.md](testing.md#prostředí)) (štítek v hero a texty akce) a uloží ho do paměti na 5 minut.
- **Akce:** okno se ukáže až po rozhodnutí o cookies a po nastavené prodlevě. Zavření platí do zavření karty, nebo dokud se nastavení nezmění. Odkaz z okna přidá do adresy `?sleva=5` a formuláře pak pošlou nárok na akci.
- **Souhlas:** volba je v `localStorage` pod `bc-consent-v1`. Dokud návštěvník nerozhodne, nic se neměří.
- **Analytika:** Microsoft Clarity se načte jen se souhlasem a po první interakci. Po odvolání dostane Clarity pokyn k ukončení souhlasu, skript ale zůstane načtený do obnovení stránky.

## Chyby a výpadky

Když databáze neodpoví nebo chybí klíče, použijí se výchozí texty z `types/siteSettings.ts`. Akce je v nich zapnutá se slevou 10 %, takže se při výpadku ukáže, i když ji Bob v databázi vypnul.

## Konfigurace

`SUPABASE_URL`, `SUPABASE_ANON_KEY`, `NEXT_PUBLIC_CLARITY_ID`. Bez Clarity ID se analytika nenačte.