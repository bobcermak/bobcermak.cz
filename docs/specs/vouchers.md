# Vouchery

Pokrývá konfigurátor voucheru pro podniky a prodej voucherů na Bobovy služby: objednávku, platbu, kód, fakturu a uplatnění. Vzhled popisuje [vzhled.md](vzhled.md), e-maily [emails.md](emails.md#platba-a-objednávka-voucheru-návrh). Nepatří sem prodej voucherů na webech klientů.

Stav: schváleno. Vazby: T-029, D-053, D-060, D-061, D-062.
Kód: zatím není. Požadavky: FR-010, FR-012.

## Konfigurátor pro podniky

Stránka `/vouchery` podle prototypu. Náčrt vzniká jen v prohlížeči, server ho nekreslí.

- Volby: šablona, barvy, název, logo, částka nebo služba, texty a platnost. Živý náhled obou stran a věta, že jde o náčrt, jsou vidět pořád.
- Logo zůstává v prohlížeči. Přijme PNG, JPG, WebP a SVG do 3 MB a před odesláním ho převede na PNG nejvýš 1200 px a 500 kB, protože serverová akce přijme nejvýš 1 MB i s ostatními údaji. SVG se tak nikdy nedostane na server ani do e-mailu.
- Ukázkový nákup a ověření kódu běží jen na stránce, nic neposílají a jsou označené jako ukázka. Platí v nich jen kód `VZOR-2026`.
- Odeslání je kalkulace ([inquiries.md](inquiries.md#odeslání-kalkulace)) se stejnou ochranou, opakováním, souhlasem a okny. „Jen návrh“ pošle `none` s položkou `voucher-design` (2 490 Kč). „Prodej na webu“ pošle `byznys` s `vouchers` a `voucher-design` (od 60 190 Kč). Cenu ukazuje a ověřuje stejný výpočet jako kalkulačka.
- Zadání (volby a texty, bez loga) jde do nového nepovinného sloupce `voucher_brief` v `leads`, nejvýš 4 kB, včetně údaje, jestli zákazník nahrál logo. Server přijme jen známá pole a omezené délky. Migrace přidá sloupec i do pravidla pro zápis a do funkce `lead_retry_claim`, kterou kvůli tomu musí smazat, vytvořit a znovu jí nastavit práva.
- `id` odeslání se změní s každou změnou zadání, textu i loga, aby Bob nedostal starou verzi.
- Logo se neukládá, odejde jen jako příloha Bobovi. Když se e-mail posílá znovu později, stojí v něm, že zákazník nahrál logo a Bob si o něj má říct.

## Prodej voucherů

Stránka `/vouchery/darovat` podle prototypu, tři kroky a náhled, který se mění při psaní.

- Hodnota je 1 000, 3 000, 5 000, 10 000 Kč nebo vlastní od 500 do 100 000 Kč, nebo služba: logo, kontrola webu, web START. Ceny služeb jsou z [ceníku](pricing.md#ceník-v-kódu-a-výpočet).
- Údaje: jméno obdarovaného, od koho (nepovinné, jen na voucher), vzkaz do 90 znaků, komu poslat, jméno a příjmení kupujícího, jeho e-mail a případně e-mail obdarovaného. Pod tlačítkem „Potřebuji fakturu na firmu“ jsou název, IČO a adresa. Jméno kupujícího a firemní údaje v prototypu nejsou, mají vzhled ostatních polí.
- Ochrana je stejná jako u [kalkulace](inquiries.md#odeslání-kalkulace): skrytá past, minimální doba vyplnění, společný limit pokusů z IP a časové limity. Past se nejmenuje `company` a firemní pole taky ne, aby je automatické vyplnění nespojilo.
- Vedle tlačítka je cena, že voucher platí 12 měsíců od zaplacení a jde použít jednou, zbytek propadá, že nepoužitý jde vrátit do 14 dní od doručení, a odkaz na obchodní podmínky. Tlačítko se jmenuje „Objednat a zaplatit“, aby bylo jasné, že objednávka zavazuje k platbě (text ověří T-054H).
- Bez [konfigurace](#konfigurace) je prodej vypnutý: stránka vrátí 404 a odkazy na ni nejsou vidět, konfigurátor pro podniky funguje dál.

1. Server ověří údaje a cenu spočítá sám. Když se liší od té, kterou návštěvník viděl, nic neuloží a vrátí novou k potvrzení.
2. Uloží objednávku pod `id` z prohlížeče a přidělí číslo, které je i variabilní symbol. Stejné `id` se stejným obsahem vrátí stejnou objednávku, takže dvojí kliknutí druhou nevytvoří. Prohlížeč po každé změně údajů vytvoří nové `id`, stejné `id` s jiným obsahem server odmítne.
3. Pošle e-mail Bobovi a kupujícímu a vrátí platební údaje. Obrazovka ukáže QR kód, účet, částku a symbol.
4. Peníze dorazí, Bob na stránce objednávky zadá den přijetí platby (předvyplněný dneškem) a klikne na „Zaplaceno“. Hned odejde voucher a faktura.
5. Obdarovaný se ozve s kódem. Bob najde e-mail podle kódu a na stránce objednávky voucher uplatní.

QR kód je česká QR platba (formát SPD) s IBAN, částkou, měnou CZK, variabilním symbolem a zprávou. Kreslí ho knihovna na serveru, žádná cizí služba údaje nedostane.

## Stavy objednávky

| Stav | Jak vznikne | Co jde dál |
|---|---|---|
| čeká na platbu | objednávka | zaplaceno, zrušeno |
| zaplaceno | Bob potvrdil platbu | uplatněno, vráceno |
| uplatněno | Bob uplatnil kód | zaplaceno (do 5 minut jde uplatnění vzít zpět) |
| vráceno | Bob potvrdil, že peníze poslal zpět, kód přestane platit | nic |
| zrušeno | Bob objednávku zrušil | zaplaceno, když peníze přece dorazí |

- Po 14 dnech bez platby stránka ukáže „nezaplaceno včas“. Potvrdit ji jde dál, upomínky se neposílají.
- Lhůta na vrácení běží 14 dní od posledního odeslání voucheru, platnost 12 měsíců ode dne přijetí platby. Všechny dny se počítají v čase Europe/Prague.
- Vrácení po lhůtě a uplatnění po konci platnosti stránka povolí až po upozornění, rozhoduje Bob.
- Peníze vrací Bob ručně z banky a opravný doklad vystaví sám, web ho nedělá.
- Kód má tvar `BC-XXXX-XXXX` ze znaků, které se nepletou, vzniká náhodně až při zaplacení a je jedinečný.
- Přechod mezi stavy proběhne v databázi najednou a jen jednou. Dvojí klepnutí na „Zaplaceno“ nevytvoří druhý kód, fakturu ani e-mail.

## Stránka objednávky

Bob nemá administraci. Každá objednávka má tajnou adresu `/vouchery/objednavka/<token>`, kterou dostane v e-mailu a platí po celou dobu.

- Ukáže stav, údaje objednávky a jen tlačítka, která teď jdou použít. Otevření stránky nic nezmění, změnu udělá až tlačítko s potvrzením částky a symbolu. Poštovní ochrana tak odkazem nic nepotvrdí.
- Token je podpis `id` klíčem `VOUCHER_LINK_SECRET`. Bez platného tokenu stránka vrátí 404. Každé tlačítko pošle token znovu a server ho ověří, samotné `id` nestačí, protože kupující ho zná.
- Když klíč unikne, Bob ho vymění a skript vypíše nové adresy všech platných objednávek. Staré přestanou fungovat.
- Neindexuje se, neukládá se do mezipaměti, neposílá adresu dál (`no-referrer`) a nenačítá Clarity.
- Ukáže, které e-maily odešly, a každý jde poslat znovu, i na opravenou adresu.
- Klíč opakování e-mailu se skládá z objednávky, druhu e-mailu a čísla pokusu. Číslo zvýší jen ruční „Poslat znovu“ nebo oprava adresy, takže Resend nový pokus neodmítne jako už odeslaný a automatické opakování nic nezdvojí.

## Voucher a faktura

- Obojí je PDF, které složí server přes `@react-pdf/renderer` s písmy Unbounded a Onest z repa. PDF se neukládá, z uložených údajů jde kdykoliv složit stejné. Voucher vypadá jako lístek z prototypu a nese kód, platnost, vzkaz a návod.
- Faktura má vlastní řadu `V` + rok + pořadí (`V2026001`), oddělenou od Bobových faktur. Číslo se přidělí až při zaplacení, takže řada nemá díry. Obsahuje dodavatele z `types/legal.ts`, odběratele (jméno a příjmení, nebo firmu, IČO a adresu; jestli je u soukromé osoby nutná i adresa, ověří T-054H), číslo, datum vystavení (den kliknutí, podle něj je i rok řady), datum úhrady (den přijetí platby), položku, částku, „Zaplaceno převodem“ a že Bob není plátce DPH.
- Údaje na faktuře se uloží při zaplacení, pozdější změna ceníku nebo adresy starou fakturu nezmění.

- Písma se do serverové funkce přibalí přes `outputFileTracingIncludes`, jinak by PDF fungovalo jen na počítači.

## Data

Migrace prodeje přidá tabulku `voucher_orders`, čítač čísel podle roku a tabulku s otiskem klíče a nic stávajícího nemění. Zadání z konfigurátoru má vlastní migraci tabulky `leads`.

- Veřejný klíč nesmí tabulku číst ani do ní psát. Web k ní přistupuje jen přes databázové funkce s tajným klíčem `VOUCHER_DB_KEY`, stejným způsobem jako [opakované odeslání](inquiries.md#opakované-odeslání-e-mailu-bobovi).
- Funkce: založit, načíst podle `id`, změnit stav, zapsat odeslaný e-mail a vyzvednout neodeslané.
- Mimo živý web se pracuje ve schématu `test`, čísla a kódy mají začátek `TEST` a QR platba nemá účet, takže nejde zaplatit.
- Údaje obdarovaného se použijí jen k doručení. Jak dlouho se objednávky drží, určí T-054H, faktury mají zákonnou dobu.

## Chyby a výpadky

| Situace | Co se stane |
|---|---|
| databáze objednávku neuloží nebo neodpoví | chyba s telefonem a e-mailem, údaje zůstanou, žádná platba se neukáže |
| uloží se, ale e-mail Bobovi neodejde | kupující platbu vidí, Bobovi ho pošle znovu vlastní plánovaná funkce, oddělená od kalkulací, takže se navzájem nezdrží. Po hodině to hlásí kontrolní adresa `/api/health/vouchers`, která při nenastaveném prodeji hlásí v pořádku |
| neodejde e-mail kupujícímu | obrazovka to řekne a nabídne uložit QR kód a údaje zkopírovat |
| po „Zaplaceno“ neodejde voucher nebo se nesloží PDF | stav zůstane zaplaceno, stránka řekne, co neodešlo, a nabídne „Poslat znovu“. Kód ani číslo faktury se nezmění |
| kupující zadá špatný e-mail | Bob ho na stránce objednávky opraví a pošle e-mail znovu |
| přijde jiná částka | Bob platbu nepotvrdí a ozve se, web to neřeší |

## Konfigurace

| Proměnná | K čemu |
|---|---|
| `VOUCHER_IBAN` | účet pro platby, v repu není. Na živém webu bez něj nejdou nové objednávky |
| `VOUCHER_DB_KEY` | klíč k databázovým funkcím, otisk vkládá Bob ručně |
| `VOUCHER_LINK_SECRET` | podpis tajných adres |

- Správa už prodaných voucherů potřebuje jen oba klíče. Odebráním `VOUCHER_IBAN` se zastaví prodej, prodané vouchery fungují dál. Změna se projeví po novém nasazení.
- Mimo živý web stačí ke zkoušce oba klíče, `VOUCHER_IBAN` se nečte.