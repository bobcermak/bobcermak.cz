# Nastavení webu a souhlas

Pokrývá texty měněné bez nasazení, vyskakovací akci, souhlas s cookies a analytiku.

Stav: platí. Vazby: T-025.
Kód: `contexts/`, `components/overlays/`, `components/analytics/`, `lib/services/supabase/queries/siteSettings.ts`, `types/siteSettings.ts`, `types/promo.ts`.

## Jak funguje

- **Nastavení:** layout načte řádek `id = 1` z tabulky `site_settings` ve schématu podle prostředí ([testing.md](testing.md#prostředí)) (štítek v hero a texty akce) a uloží ho do paměti na 5 minut.
- **Akce:** okno se srolovaným plakátem se ukáže až po rozhodnutí o cookies a po nastavené prodlevě ([motion.md](motion.md#okna)). Zavření platí do zavření karty, nebo dokud se nastavení nezmění. Odkaz z okna přidá do adresy `?sleva=5` a dotaz pak pošle nárok na akci. Odkaz přitom vede do kalkulačky, která nárok nepřenáší, proto se akce nesmí zapnout, dokud se to nevyřeší. Server ho přijme, jen když je akce zapnutá, a jinak ho ignoruje. Bob akci zapíná jen se skutečnou nabídkou.
- **Souhlas:** volba je v `localStorage` pod `bc-consent-v1`. Dokud návštěvník nerozhodne, nic se neměří. Odpověď platí hned i ve všech otevřených kartách. Lišta vlevo dole se ukáže po první interakci, volbu jde změnit na stránce `/cookies`.
- **Analytika:** Microsoft Clarity se načte jen se souhlasem a po první interakci. Po odvolání dostane Clarity pokyn k ukončení souhlasu, skript ale zůstane načtený do obnovení stránky. Formuláře a potvrzení odeslání mají v kódu `data-clarity-mask`, takže se jejich obsah nenahrává.

## Chyby a výpadky

Když databáze neodpoví nebo chybí klíče, použijí se výchozí texty z `types/siteSettings.ts`. Akce je v nich vypnutá, při výpadku se tedy neukáže (D-008). Zkušební texty ji mají také vypnutou. Okno hlídají automatické testy s vlastním nastavením.

## Konfigurace

`SUPABASE_URL`, `SUPABASE_ANON_KEY`, `NEXT_PUBLIC_CLARITY_ID`. Bez Clarity ID se analytika nenačte.

## Akce a souhlas na novém webu (návrh)

- **Štítek v hero** nový web neukazuje, sloupce v databázi zůstávají kvůli živému webu.
- **Clarity** na stránce objednávky voucheru se vůbec nenačte a její formulář má skrytí zapsané v kódu.