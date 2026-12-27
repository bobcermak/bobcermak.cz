# Poptávky a zprávy

Pokrývá odeslání kalkulace a kontaktního formuláře, ochranu proti spamu, uložení a e-maily. Výpočet ceny popisuje [pricing.md](pricing.md).

Stav: platí. Vazby: T-007.
Kód: `lib/actions/`, `lib/antiSpam.ts`, `lib/services/supabase/`, `lib/services/resend/`, `components/emails/`. Požadavky: FR-002, FR-003, FR-016 (zatím nesplněné).

## Jak funguje

Kalkulace jde přes `submitLead`, zpráva přes `submitContact`. Obě postupují stejně:

1. Vyplněné skryté pole `company`, odeslání do 800 ms nebo chybějící údaj o čase znamená robota. V produkci uvidí úspěch, ale nic se neuloží ani neodešle, zůstane jen záznam v logu.
2. Příliš mnoho pokusů z jedné IP skončí hláškou, ať to zkusí později. Web posílá limit 10 za 10 minut, společný pro oba formuláře. Počítají se jen pokusy, které prošly ověřením, a bez zjištěné IP limit neplatí.
3. Server ověří e-mail, souhlas a u zprávy i text. U kalkulace přijme jen známý typ a doplňky a cenu spočítá znovu sám.
4. Zapíše řádek do Supabase a pošle e-mail zákazníkovi. Bob dostane stejný e-mail s adresou zákazníka pro odpověď. Mimo živý web se zapisuje do schématu `test` a oba e-maily jdou jen Bobovi ([testing.md](testing.md#zkušební-e-maily)).

## Data

| Tabulka | Co obsahuje |
|---|---|
| `leads` | `source`, kontakt, typ projektu, stránky, doplňky, spěch, textová cena, `price_low`, `yearly`, stav `new` |
| `messages` | `source`, kontakt, téma, text, stav `new` |

- `price_low` je základ a doplňky bez rozsahu a spěchu, takže to není skutečná jednorázová cena.
- `yearly` je vždy `true`.
- Nárok na akci se neukládá, je jen v e-mailech.
- Zápis neznámého sloupce selže celý. Nové sloupce proto musí být nepovinné nebo mít výchozí hodnotu a migrace musí proběhnout před nasazením kódu.
- Pole pro název podniku se nesmí jmenovat `company`, jinak by každá poptávka skončila jako robot.

Web přistupuje do databáze s veřejným klíčem (`SUPABASE_ANON_KEY`) jen ze serveru. Do `leads` zapisuje, čtení databáze odmítá (ověřeno dotazem 2026-12-25). Limit pokusů drží funkce `rate_limit_check` a `rate_limit_record`. Schéma databáze a pravidla přístupu jsou v `supabase/migrations/`, postup změn popisuje [testing.md](testing.md#změny-databáze).

> **návrh:** Zápis pokusu smaže IP adresy starší než 1 den. Platí po spuštění druhé migrace v `public` (T-007).

Web slibuje smazání poptávek nejdéle do 3 let, v repu ale žádné mazání není. E-maily a IP adresy se zapisují i do logů. Souhlas a zásady zmiňují jen e-mail, jméno a parametry, takže telefon a název podniku vyžadují jejich úpravu.

## Chyby a výpadky

| Situace | Co se stane |
|---|---|
| selže zápis i e-mail zákazníkovi | návštěvník uvidí chybu a e-mail na Boba, vyplněné údaje zůstanou; kopie Bobovi přitom mohla odejít |
| zápis projde, e-mail Bobovi ne | návštěvník uvidí úspěch, Bob se o poptávce nedozví, dokud se nepodívá do databáze |
| selže jen zápis | návštěvník uvidí úspěch, Bob má jen e-mail |
| selže zápis i e-mail Bobovi, zákazníkovi dojde | návštěvník uvidí úspěch, ale Bob se o poptávce nedozví |
| skryté pole vyplní prohlížeč sám | návštěvník uvidí úspěch, poptávka je ztracená |
| volání akce spadne (offline, vypršení, stará verze stránky) | formulář chybu nezachytí a web nemá vlastní chybovou stránku; podle kódu se ukáže obecná chyba a vyplněné údaje zmizí |
| selže limit pokusů | odeslání pokračuje bez limitu |

Případy, kdy se poptávka ztratí nebo o ní Bob neví, vyřeší návrh kalkulačky v2 (FR-002).

## Konfigurace

`SUPABASE_URL`, `SUPABASE_ANON_KEY`, `RESEND_API_KEY`, `CALCULATOR_FROM_EMAIL`, `CONTACT_FROM_EMAIL`, `LEAD_TO_EMAIL`. Bez `RESEND_API_KEY` nebo `LEAD_TO_EMAIL` se neposílá žádný e-mail. Bez adres odesílatele se posílá z testovací adresy Resendu.