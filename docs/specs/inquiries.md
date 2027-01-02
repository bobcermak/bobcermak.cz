# Poptávky a zprávy

Pokrývá odeslání kalkulace a dotazu, ochranu proti spamu, uložení a e-maily. Výpočet ceny popisuje [pricing.md](pricing.md).

Stav: platí. Vazby: T-025, T-029.
Kód: `lib/actions/`, `lib/calculationInput.ts`, `lib/calculationSummary.ts`, `lib/deadline.ts`, `lib/antiSpam.ts`, `lib/leadRetry.ts`, `netlify/functions/lead-retry.mts`, `app/api/health/leads/`, `lib/services/supabase/`, `lib/services/resend/`, `components/emails/`. Požadavky: FR-002, FR-003, FR-016 (zatím nesplněné).

## Jak funguje

Kalkulace jde přes `submitLead`, dotaz přes `submitContact` a hovor přes `submitCall` ([pravidla](#dotaz-a-hovor)). Obě postupují podobně:

1. Vyplněné skryté pole `company`, odeslání do 800 ms nebo chybějící údaj o čase znamená robota. Nic se neuloží ani neodešle, zůstane jen záznam v logu. U kalkulace uvidí v produkci úspěch, u dotazu chybu.
2. Příliš mnoho pokusů z jedné IP skončí hláškou, ať to zkusí později. Web posílá limit 10 za 10 minut, společný pro oba formuláře. Počítají se jen pokusy, které prošly ověřením, a bez zjištěné IP limit neplatí.
3. Server ověří kontakt, u kalkulace souhlas a u dotazu text. U kalkulace přijme jen známý typ a doplňky a cenu spočítá znovu sám.
4. Zapíše řádek do Supabase a pošle e-maily. Mimo živý web se zapisuje do schématu `test` a oba e-maily jdou jen Bobovi ([testing.md](testing.md#zkušební-e-maily)).

Vzhled a texty e-mailů popisuje [emails.md](emails.md). Kalkulace přes `submitLead` pošle Bobovi stejný e-mail jako zákazníkovi, s adresou zákazníka pro odpověď.

## Data

| Tabulka | Co obsahuje |
|---|---|
| `leads` | `source`, kontakt, typ projektu, stránky, doplňky, spěch, textová cena, `price_low`, `yearly`, stav `new` |
| `messages` | `source`, e-mail nebo telefon, kdy zavolat, téma, text, stav `new` |

- `price_low` je základ a doplňky bez rozsahu a spěchu, takže to není skutečná jednorázová cena.
- `yearly` je vždy `true`.
- Nárok na akci se neukládá, je jen v e-mailech.
- Zápis neznámého sloupce selže celý. Nové sloupce proto musí být nepovinné nebo mít výchozí hodnotu a migrace musí proběhnout před nasazením kódu.
- Pole pro název podniku se nesmí jmenovat `company`, jinak by každá poptávka skončila jako robot.

Web přistupuje do databáze s veřejným klíčem (`SUPABASE_ANON_KEY`) jen ze serveru. Do `leads` zapisuje, čtení databáze odmítá (ověřeno dotazem 2026-12-25). Limit pokusů drží funkce `rate_limit_check` a `rate_limit_record`. Schéma databáze a pravidla přístupu jsou v `supabase/migrations/`, postup změn popisuje [testing.md](testing.md#změny-databáze).

Zápis pokusu zároveň smaže IP adresy starší než 1 den.

Web slibuje smazání poptávek nejdéle do 3 let, v repu ale žádné mazání není. E-maily a IP adresy se zapisují i do logů. Souhlas a zásady zmiňují jen e-mail, jméno a parametry, takže telefon v dotazu a název podniku vyžadují jejich úpravu (T-037).

## Chyby a výpadky

Výpadky dotazu jsou v [jeho sekci](#dotaz-a-hovor).

| Situace | Co se stane |
|---|---|
| kalkulace: selže zápis i e-mail zákazníkovi | návštěvník uvidí chybu a e-mail na Boba, vyplněné údaje zůstanou; kopie Bobovi přitom mohla odejít |
| kalkulace: zápis projde, e-mail Bobovi ne | návštěvník uvidí úspěch, Bob se o poptávce nedozví, dokud se nepodívá do databáze |
| kalkulace: selže jen zápis | návštěvník uvidí úspěch, Bob má jen e-mail |
| kalkulace: selže zápis i e-mail Bobovi, zákazníkovi dojde | návštěvník uvidí úspěch, ale Bob se o poptávce nedozví |
| kalkulace: skryté pole vyplní prohlížeč sám | návštěvník uvidí úspěch, poptávka je ztracená |
| kalkulace: volání akce spadne (offline, vypršení, stará verze stránky) | formulář chybu nezachytí a web nemá vlastní chybovou stránku; podle kódu se ukáže obecná chyba a vyplněné údaje zmizí |
| selže limit pokusů | odeslání pokračuje bez limitu |

Případy, kdy se poptávka ztratí nebo o ní Bob neví, vyřeší návrh kalkulačky v2 (FR-002).

## Konfigurace

`SUPABASE_URL`, `SUPABASE_ANON_KEY`, `RESEND_API_KEY`, `CALCULATOR_FROM_EMAIL`, `CONTACT_FROM_EMAIL`, `LEAD_TO_EMAIL`. Bez `RESEND_API_KEY` nebo `LEAD_TO_EMAIL` se neposílá žádný e-mail. Bez adres odesílatele se posílá z testovací adresy Resendu.

`LEAD_RETRY_KEY` je tajný klíč pro [opakované odeslání](#opakované-odeslání-e-mailu-bobovi). Klíč i jeho otisk vytváří a ukládá Bob, v repu nejsou.

## Odeslání kalkulace

Serverová akce `submitCalculation` pro nový výběr. Stránka ji zatím nevolá, nahradí s ní `submitLead` v T-029, a to včetně části pro prohlížeč. Dotaz popisuje [sekce níže](#dotaz-a-hovor).

Prohlížeč pošle e-mail, souhlas, výběr, cenu, kterou návštěvník viděl, a `id` odeslání (UUID). Stejné `id` použije i při opakování a drží ho v kartě spolu s výběrem a e-mailem, takže přežije i obnovení stránky. Nové vznikne po úspěchu, po změně výběru či e-mailu a po potvrzení nové ceny ze serveru. Když první pokus prošel a jen se ztratila odpověď, vznikne tak druhý řádek a další e-maily s novou cenou, platí ten poslední. Server:

1. Vyřadí roboty a hlídá limit pokusů jako dnes. Robotovi už netvrdí úspěch, ukáže chybu s telefonem a e-mailem.
2. Ověří e-mail, souhlas a výběr a spočítá cenu ([pricing.md](pricing.md#ceník-v-kódu-a-výpočet)). Poslaná cena slouží jen k porovnání. Když se liší, nic neuloží ani neodešle a vrátí novou cenu i s rozpadem k potvrzení. Po potvrzení posílá prohlížeč k porovnání cenu ze serveru, ne svůj výpočet.
3. Uloží řádek do `leads` pod `id` odeslání obyčejným `insert`. Chyba 23505 znamená, že už uložený je.
4. Pošle e-mail Bobovi a zákazníkovi. Když se řádek neuložil, pošle nejdřív Bobovi a zákazníkovi jen po jeho úspěchu.
5. Když se řádek uložil a e-mail Bobovi odešel, zapíše čas odeslání (`owner_notified_at`). Když se zápis času nepovede, návštěvníka se to netýká a kalkulaci později vyzvedne [opakované odeslání](#opakované-odeslání-e-mailu-bobovi).

S poptávkou může přijít kód slevy, ověří se podle [pricing.md](pricing.md#sleva-5-). Čas nalezení uplatněné slevy se uloží do `discount_found_at`.

Úspěch vidí návštěvník, když se poptávka uložila nebo e-mail Bobovi odešel. Potvrzení na obrazovce řekne, jestli mu odešel e-mail.

Databáze i Resend mají na odpověď 4 s, limit pokusů a zápis času 2 s. Celé odeslání má na serveru společný termín 14 s, e-mail zákazníkovi a zápis času dostanou jen zbytek. Prohlížeč čeká 20 s. E-maily kalkulace nečtou nastavení webu.

Každý e-mail nese klíč opakování (`lead-<id>-owner`, `lead-<id>-customer`), který Resend drží 24 hodin. Odpověď `invalid_idempotent_request` znamená, že e-mail už odešel. Odpověď `concurrent_idempotent_requests` znamená, že první pokus ještě běží, e-mail se proto za odeslaný nepovažuje. Když Resend odmítne e-mail Bobovi kvůli chybnému poli (`validation_error`), odejde znovu bez adresy pro odpověď s klíčem `lead-<id>-owner-plain`. Adresu zákazníka má Bob v textu.

| Situace | Co se stane |
|---|---|
| selže zápis, e-mail Bobovi odejde | úspěch, Bob má celou poptávku v e-mailu s poznámkou, že v databázi možná není (zápis mohl projít až po limitu) |
| zápis projde, e-mail Bobovi ne | úspěch, e-mail Bobovi pošle [opakované odeslání](#opakované-odeslání-e-mailu-bobovi) |
| selže zápis i e-mail Bobovi | chyba s telefonem a e-mailem, výběr i e-mail zůstanou, tlačítko nabídne nový pokus |
| selže jen e-mail zákazníkovi | úspěch, obrazovka řekne, že potvrzení neodešlo |
| volání spadne nebo vyprší | stejná chyba jako výše, opakování nic nezdvojí. Po druhém pádu nabídne obnovit stránku, po novém nasazení je totiž stará verze nefunkční |

### Poznámka (návrh)

Prohlížeč pošle i nepovinnou poznámku, nejvýš 1000 znaků (D-050). Server z ní odstraní krajní mezery, delší odmítne, a uloží ji do nového nepovinného sloupce `note` tabulky `leads`. Vypíše ji v obou e-mailech i v opakovaném e-mailu Bobovi. Text je od návštěvníka, v e-mailu se proto vypisuje jen jako prostý text. Text souhlasu i zásady zmíní poznámku. Migrace musí proběhnout před nasazením kódu, SQL schválí Bob.

## Uložení kalkulace

Migrace `0003_calculation_leads.sql` jen přidává a musí proběhnout před nasazením kódu, starý kód zapisuje dál.

| Sloupec | Obsah |
|---|---|
| `langs`, `care`, `payment` | výběr podle [pricing.md](pricing.md#ceník-v-kódu-a-výpočet) |
| `one_time`, `yearly_price`, `monthly` | ceny ze serveru, u aplikace je `yearly_price` prázdné |
| `price_from` | jestli je jednorázová cena „od“ |
| `savings`, `discount_found_at` | uplatněná zvýhodnění a datum nalezení slevy |
| `pricing_version` | verze ceníku, u starých řádků prázdná |
| `owner_notified_at`, `owner_retry_at` | kdy odešel e-mail Bobovi a kdy to naposledy zkoušela kontrola |

- Položky jdou do stávajícího `extras`, základ do `project_type`, `price_low` má stejnou hodnotu jako `one_time`, `price_label` je jednorázová cena slovy a `yearly` zůstává `true`.
- U `app` a `none` se do `pages` zapíše 1, sloupec prázdný být nesmí. Horní mez `extras` se zvedne z 20 na 40.
- Pravidlo pro zápis přijme staré i nové hodnoty `project_type` a omezí délku a rozsah nových sloupců. Veřejný klíč nesmí vyplnit `owner_notified_at` a `owner_retry_at`. Migrace `0004_lead_retry.sql` pravidlo zpřísnila: čas vzniku (`created_at`) určuje databáze a každá položka `savings` musí být objekt. Omezila i délku textů v `extras` (dohromady 1000 znaků) a v `price_label` (200 znaků).
- Telefon, název podniku ani obor se v kalkulačce nesbírají (D-016).

## Opakované odeslání e-mailu Bobovi

Plánovaná funkce `lead-retry` na Netlify každých 15 minut vyzvedne uložené kalkulace, u kterých chybí `owner_notified_at` a jsou starší než 5 minut, nejvýš 10 najednou. Pošle Bobovi krátký e-mail sestavený z řádku a označí ho jako odeslaný. Neúspěšný pokus se opakuje při další kontrole a řádek, ze kterého nejde e-mail sestavit, nezdrží ostatní. Nejdřív jdou řádky, které se ještě nezkoušely, potom ty s nejstarším posledním pokusem. Celý běh skončí do 20 s: má společný termín 19 s a další e-mail nezačne, když zbývá méně než 6 s. Co se nestihne, počká.

Databázová část je v migraci `0004_lead_retry.sql`, která přidává tabulku, index a funkce, zpřísní pravidlo pro zápis a musí proběhnout před nasazením kódu.

- Do databáze přistupuje jen přes tři funkce: vyzvednutí neodeslaných, označení odeslaného a dotaz, jestli něco čeká déle než hodinu. Všechny chtějí tajný klíč, v databázi je jen jeho otisk (vestavěná `sha256`) v tabulce, kterou veřejný klíč nepřečte ani nezmění. Migrace tabulce zapne RLS a odebere všechna práva, funkcím odebere spouštění od `public` a výslovně ho povolí jen roli `anon`. Otisk vkládá Bob ručně, v migraci není.
- Vyzvednutí řádek zamkne a na 10 minut zablokuje, takže dva běhy nepošlou totéž.
- Používá stejný klíč `lead-<id>-owner`. Do 24 hodin tak Resend nepošle nic podruhé. Starší e-mail má v předmětu „možná už dorazilo“.
- Staré řádky bez `pricing_version` se nikdy neposílají.
- Adresa `/api/health/leads` vrátí chybu 503, když některá kalkulace čeká na e-mail Bobovi déle než hodinu, když chybí klíč nebo když databáze neodpoví, jinak 200. Neukáže počet ani žádný údaj. Výsledek se drží minutu v paměti serveru, každá jeho běžící kopie má vlastní. Hlídač dostupnosti z T-053 na ni Bobovi upozorní, takže se o výpadku Resendu dozví jinou cestou.
- Funkce běží jen na živém webu. V ostatních prostředích ji ověřují testy.
- Bez klíče, `RESEND_API_KEY` nebo `LEAD_TO_EMAIL` funkce nic nepošle a skončí chybou v logu. Odeslání kalkulace na klíči nezávisí, jen se neoznačí odeslaný e-mail. Proto se klíč na živém webu ověří po nasazení zkušební poptávkou.

`DISCOUNT_SECRET` je tajný klíč pro [kód slevy](pricing.md#sleva-5-).

## Dotaz a hovor

Dotaz posílá formulář „Máte dotaz?“ (`components/layout/home/question/`) přes `submitContact`. Vzhled je v [vzhled.md](vzhled.md#okna-lišty-a-potvrzení), požadavky FR-016 a FR-028.

Formulář má jméno (nepovinné), jedno pole na e-mail nebo telefon a text do 2000 znaků. Téma se nevybírá, ukládá se „Dotaz“. U telefonu se ptá, kdy zavolat: `odpoledne`, `vecer`, nebo `kdykoliv`.

- **Souhlas:** zaškrtávací políčko není, u tlačítka je věta „Údaje použiju jen k odpovědi“ s odkazem na osobní údaje (D-059). Kalkulačka souhlas má dál. Stránka o osobních údajích zatím popisuje starý formulář, upraví ji T-037. Nový formulář se do té doby nesmí nasadit.
- **Psaní telefonu:** mezery se srovnají po každé změně, i uprostřed čísla, a kurzor zůstane u své číslice. Číslice nad délku země pole nepustí a vlastní předvolbu napsanou bez plusu pozná. V poli je počet číslic a po dopsání fajfka, chyba se ukáže po krátké pauze nebo odchodu z pole a počítá dál. Od první číslice prohlížeč napovídá telefony místo e-mailů.
- **Telefon** se ukládá v mezinárodním tvaru. Server si předvolbu a počet číslic ověří sám stejnou funkcí jako prohlížeč (`lib/phone.ts`).
- **Opakování:** prohlížeč pošle `id` (UUID) a drží ho, dokud se kterékoli pole nezmění nebo formulář neodejde. Server pod ním uloží řádek a použije ho v klíči e-mailu `message-<id>-owner`, takže dvojí kliknutí ani nový pokus Bobovi nic nezdvojí. Limity a termíny jsou stejné jako u [kalkulace](#odeslání-kalkulace).
- **Pořadí e-mailů:** nejdřív Bobovi, zákazníkovi až po jeho úspěchu. Když Resend odmítne adresu pro odpověď, e-mail Bobovi odejde znovu bez ní. Kdo nechal telefon, e-mail nedostane.
- **Úspěch** znamená, že e-mail Bobovi odešel, samotné uložení nestačí (D-055). Robot nedostane falešný úspěch, ale chybu s telefonem a e-mailem.
- **Potvrzení na obrazovce** řekne u e-mailu, že odpověď přijde do 24 hodin a jestli odešla kopie, u telefonu kdy Bob zavolá.

| Situace | Co se stane |
|---|---|
| selže zápis, e-mail Bobovi odejde | úspěch, dotaz je jen v e-mailu |
| e-mail Bobovi neodejde, server neodpoví nebo volání spadne | chyba s telefonem a e-mailem, vyplněné údaje zůstanou, tlačítko nabídne nový pokus |
| neodejde jen potvrzení zákazníkovi | úspěch a věta, že kopie neodešla |

### Hovor

Okno „Domluvit hovor“ (`components/layout/call/`) otevírá tlačítko v hero a u kontaktů přes `openCall()`. Posílá ho `submitCall` a platí pro něj stejná pravidla jako pro dotaz: roboti, limit pokusů, `id` odeslání, úspěch jen po e-mailu Bobovi. Zákazník e-mail nedostane. Potvrzení na obrazovce řekne, že čas Bob ještě potvrdí.

- Má den, hodinu (posouvá se slunce po obloze), telefon a nepovinné „O čem si promluvíme“ do 120 znaků. Pod ním jsou tlačítka se začátkem věty jako u dotazu (`CALL_STARTERS`). V obou formulářích začátek přepíše, co v poli bylo (Bob 2027-01-02). Prohlížeč nabídne 5 nejbližších pracovních dnů od zítřka bez českých svátků a čas po půlhodinách od 15:00 do 20:00.
- **Termín hovoru** počítá společná `lib/callSlots.ts` v čase Europe/Prague. Server přijme jen pracovní den v příštích 14 dnech, který není svátek, a čas po půlhodině od 15:00 do 20:00. Když stránka zůstala otevřená přes noc a den už prošel, řekne to a okno nabídne nové dny.
- Když se žádost nepodaří odeslat, okno to řekne, nabídne telefon a e-mail a vyplněné údaje zůstanou.

### Data dotazu a hovoru

Obojí jde do `messages`. Migrace `0005_inquiry_messages.sql` jen přidává a uvolňuje, starý kód zapisuje dál, a musí proběhnout před nasazením kódu:

- přidává nepovinné sloupce `phone`, `call_window` a `call_at` (čas hovoru s časovým pásmem),
- `email` smí být prázdný, pravidlo pro zápis ale chce platný e-mail, nebo telefon,
- `source` přijme i `hovor`. U hovoru je povinný telefon a `call_at` v příštích 15 dnech, do `message` se zapíše přání slovy,
- téma hovoru i dotazu je „Dotaz“, dnešní pravidlo jiné než své téma nepřijme,
- délky nových sloupců omezí pravidlo pro zápis.

Pravidlo pro zápis do `messages` mění i Lupa (zdroj `lupa`) a do `leads` poznámka a zadání voucheru. Každá migrace proto vychází z pravidla z poslední předchozí a test migrací po ní ověří všechny dosavadní zdroje a sloupce.

### Rozepsaný dotaz

Text se ukládá v prohlížeči (`localStorage`) 7 dní od poslední změny, po odeslání nebo smazání zmizí a smazání jde vrátit. Jméno a kontakt se drží jen v kartě a předvyplní se ve všech formulářích. Když úložiště nejde použít, formulář funguje bez něj a stav „Uloženo“ se neukáže.