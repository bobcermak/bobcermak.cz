# Lupa na web

Pokrývá kontrolu cizí stránky zdarma na `/lupa`: měření, limity, ochranu serveru, výsledek a jeho odeslání e-mailem. Placenou kontrolu a její cenu popisuje [pricing.md](pricing.md), obecnou ochranu formulářů [inquiries.md](inquiries.md).

Stav: schváleno. Vazby: T-030, D-032, D-034.
Kód: `lib/webCheck/`, `app/api/lupa/`, `lib/actions/webCheck.ts`. Požadavky: FR-025.

## Jak funguje

Lupa kontroluje jen jednu zadanou stránku, ne celý web, a výsledek to říká.

1. Prohlížeč upraví zadanou adresu (doplní `https://`) a pošle ji serveru k přijetí.
2. Přijetí ověří adresu, započítá pokus do limitu a vrátí číslo kontroly a podepsané povolení s platností 2 minuty.
3. S povolením jdou naráz dva požadavky: vlastní čtení a Google PageSpeed.
4. Vlastní čtení stáhne stránku a vrátí 6 kontrol, celé má strop 15 s. Google vrátí rychlost a zobrazení na telefonu, strop je 50 s, protože funkce na Netlify smí běžet nejdéle 60 s.
5. Kontroly se odškrtávají, jak skutečně dobíhají. Hotových 6 se ukáže hned, dvě od Googlu se doplní.
6. Každá část výsledku je podepsaná tajným klíčem s platností 1 hodina. Podpis obsahuje druh části, číslo kontroly a adresu.
7. Návštěvník si může výsledek nechat poslat na e-mail. Server přijme jen platné podpisy se stejným číslem kontroly a e-mail složí sám.

Přijetí a obě měření jsou samostatné koncové body s metodou POST, ne server actions, protože ty prohlížeč odesílá jednu po druhé. Adresa je v těle požadavku, aby se nedostala do logů.

## Kontroly

Stavy: v pořádku, dalo by se zlepšit (jen rychlost, do skóre se počítá jako v pořádku), chyba, nepodařilo se zkontrolovat (do skóre se nepočítá). Skóre je „5 z 6“ podle počtu skutečně provedených kontrol.

| Kontrola | Zdroj | Chyba, když |
|---|---|---|
| Rychlost na telefonu | Google, LCP z měření Lighthouse | nad 4 s; od 2,5 do 4 s dalo by se zlepšit |
| Zobrazení na telefonu | Google, audity Lighthouse | chybí nastavení pro telefon nebo audit najde problém se čtením |
| Zabezpečené spojení | server | `https` nefunguje, certifikát neplatí nebo `http` nepřesměruje na `https`. Při neplatném certifikátu se zbytek přečte přes `http`, když to jde |
| Název stránky pro Google | server | `title` chybí nebo je prázdný |
| Popis pro Google | server | `meta description` chybí nebo je prázdný |
| Obrázky | server, prvních 10 obrázků | obrázek nemá atribut `alt` nebo má přes 500 kB; prázdný `alt` je v pořádku. Když server velikost neuvede, hodnotí se jen `alt` |
| Náhled při sdílení | server | chybí `og:image` nebo obrázek vrací 404. Jiné selhání je „nepodařilo se zkontrolovat“ |
| Telefon a e-mail na klepnutí | server | v textu je telefon nebo e-mail, který není odkaz `tel:` nebo `mailto:`. Za telefon se bere jen číslo s `+420` nebo vedle slova tel., telefon či mobil |

- Když stránka kontakt vůbec neobsahuje, poslední kontrola to řekne a do skóre se nepočítá. Kontakt může být na jiné stránce webu.
- Odpověď jiná než 2xx nebo ochranná stránka proti robotům není obsah webu. Kontroly z kódu pak skončí jako „nepodařilo se zkontrolovat“.
- Stránku, kterou skládá až JavaScript (v kódu skoro není text), server poctivě nepřečte. Co v kódu chybí (název, popis, obrázky, náhled, kontakty), skončí jako „nepodařilo se zkontrolovat“, ne jako chyba.
- Které audity Lighthouse vrací pro zobrazení na telefonu, se ověří na skutečné odpovědi při implementaci. Text kontroly nesmí slibovat víc, než audit měří.

## Ochrana

Server stahuje adresu, kterou zadá cizí člověk. Stejná pravidla platí pro stránku, přesměrování i obrázky:

- Jen `http` a `https` na portech 80 a 443, bez jména a hesla v adrese a bez IP adresy místo domény.
- Doména se přeloží na IP adresy a když je kterákoli vnitřní, místní nebo vyhrazená, kontrola skončí. Patří sem i `100.64.0.0/10`, `169.254.0.0/16` a IPv4 zabalená v IPv6.
- Stahuje se přes `node:http` a `node:https` s vlastním překladem domény, který vrátí jen ověřenou IP. Překlad se tak nedá mezi ověřením a spojením změnit.
- Nejvýš 5 přesměrování, každé projde celým ověřením znovu.
- Stránka nejvýš 2 MB po rozbalení, jen HTML. U obrázků se čtou jen hlavičky a tělo se zahodí.
- Bez cookies a s vlastním označením robota, které odkazuje na `/lupa`.
- Google dostane jen adresu, která prošla ověřením.

Limity (D-034):

| Co | Limit | Po překročení |
|---|---|---|
| kontroly | 5 za 10 minut a 20 za den na jednu IP | hláška, kdy nejpozději to jde zkusit znovu, a odkaz na placenou kontrolu |
| volání Googlu | 2 na jednu kontrolu (měření a jeden nový pokus) a denní strop pro celou Lupu | běží jen vlastní čtení |
| výsledek na e-mail | 3 za den na jednu IP, jeden výsledek jednomu příjemci jednou | hláška a přímý kontakt na Boba |

- Pokus se nejdřív zapíše a pak se ověří, v jednom kroku databáze, aby limit neobešlo víc požadavků naráz.
- Počítadla jsou oddělená od formulářů, aby kontrola nezablokovala poptávku.
- Když počítadlo nejde přečíst nebo chybí IP, Lupa kontrolu i odeslání odmítne. Formuláře v takové situaci pokračují, tady ale limit chrání server, klíč i cizí e-mailové schránky.
- IP se bere z hlavičky `x-nf-client-connection-ip`, kterou nastavuje Netlify a návštěvník ji nepodvrhne.
- Formulář e-mailu má i past na roboty a souhlas jako kontaktní formulář.

## Data

- Kontrola bez e-mailu neuloží adresu webu ani výsledek, a to ani do logů.
- Počítadla mají vlastní tabulku `web_check_hits`: druh pokusu, otisk IP vytvořený tajným klíčem a čas. IP se neukládá a řádky starší než 24 hodin se mažou při dalším zápisu. Tabulka je čistě nová, živý web ji nepoužívá. SQL před spuštěním schvaluje Bob.
- S e-mailem se uloží zpráva do `messages` se zdrojem `lupa`: e-mail, téma „Lupa na web“, adresa webu a výsledek jako text. Že tabulka zdroj `lupa` přijme, se ověří před programováním, její schéma v repu není.
- E-mail návštěvníkovi obsahuje jen doménu bez cesty a bez odkazu, stavy, naměřené hodnoty a naše texty. Texty z cizí stránky v něm nejsou, aby přes Lupu nešlo posílat cizí obsah.
- Pole s adresou a výsledek jsou skryté před nahráváním Microsoft Clarity.
- Zásady soukromí doplní, že adresu webu dostane Google, co se uloží při zadání e-mailu a jak dlouho drží otisk IP.

## Stavy

| Stav | Co je vidět |
|---|---|
| čeká na adresu | pole a tlačítko „Podívat se“ |
| měří | tlačítko je zablokované s „Dívám se“, u každé kontroly je skutečný průběh, po 10 s i text, že Google měří až minutu |
| část hotová | 6 výsledků, u dvou od Googlu „Ještě měřím“ |
| hotovo | skóre, chyby první, nabídka placené kontroly a e-mailu, „Zkusit jiný web“ |
| Google selhal | 6 výsledků a „Zkusit znovu“ jen pro měření Googlem |
| e-mail | odesílání, potvrzení, nebo chyba s vyplněným e-mailem |

Průběh čte i čtečka obrazovky. Při omezeném pohybu se stavy mění bez animace.

## Chyby a výpadky

| Situace | Co se stane |
|---|---|
| neplatná nebo zakázaná adresa | „Zadejte adresu ve tvaru vasefirma.cz.“, adresa zůstane v poli |
| web neexistuje nebo neodpovídá | „Na tuhle adresu se nedostanu.“, zadaná adresa zůstane v poli |
| web roboty odmítá | kontroly z kódu skončí jako nepodařilo se zkontrolovat, Google se zkusí dál |
| překročený limit | podle tabulky v sekci Ochrana |
| nejde ověřit limit | „Lupa teď nefunguje, zkuste to za chvíli.“ a přímý kontakt |
| podpis vypršel | „Výsledek je starší než hodina, zkontrolujte web znovu.“ |
| selže uložení i e-mail | chyba a přímý kontakt, e-mail i výsledek zůstanou |
| e-mail odejde, uložení ne, ale Bob má kopii | návštěvník uvidí úspěch |
| e-mail odejde, uložení ani kopie Bobovi ne | „Výsledek jsem vám poslal, ale ke mně nedorazil.“ a přímý kontakt |
| uložení projde, e-mail návštěvníkovi ne | chyba s možností poslat znovu. Prohlížeč dostane podepsané potvrzení o uložení, takže druhý řádek nevznikne a pokus se do limitu nepočítá |

## Konfigurace

- `PAGESPEED_API_KEY`: klíč z Google Cloud omezený na PageSpeed Insights API. Bez něj Lupa udělá jen 6 vlastních kontrol.
- `WEB_CHECK_SECRET`: klíč pro podpisy a otisk IP. Bez něj se nespustí ani jedna kontrola.
- `WEB_CHECK_DAILY_MAX`: denní strop volání Googlu. Bez něj se Google nevolá. Hodnota se nastaví podle limitu, který ukáže Google Cloud u klíče `[DOPLNIT]`.