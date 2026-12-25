# Požadavky

Co projekt musí umět.

- Nadpis záznamu je pouze ID (`## FR-001`, `## NFR-001`); název je v poli `Název`.
- Nové ID = nejvyšší existující ID stejného typu + 1. ID nepřečíslovávej a nepoužívej znovu.
- Akceptační kritéria jsou pod svým požadavkem (`AC-001.1`) a nemají vlastní stav. Každý FR má aspoň jedno. Kritérium má podmínky, očekávaný výsledek a konkrétní způsob ověření.
- NFR musí jít změřit: hodnota a podmínky měření. Když je měření v popisu, kritérium nepotřebuje. Hodnota bez podmínek měření je otevřená otázka, ne požadavek.
- Stavy: `návrh` → `schváleno` → `platí`; později `nahrazeno FR-xxx` nebo `zrušeno` s důvodem. `schváleno` znamená, že to kód ještě nedělá. `platí` znamená, že kritéria jsou ověřená v dokončeném úkolu. Požadavek ve stavu `návrh` se při zrušení jeho úkolu smaže.
- Hodnota specifická pro zákazníka, instalaci nebo prostředí v požadavku není, je v konfiguraci: „konfigurovatelné, výchozí X“. Kritérium uvede, s jakou hodnotou se ověřuje.
- Požadavek, o kterém musí vědět jiný modul (odezva rozhraní, idempotence, chování při výpadku), patří do architektury systému k rozhraní, kterého se týká (jen v režimech monorepo a víc rep). Tady na něj jen odkaž.
- Oprava chyby ani refaktoring nový požadavek nezakládají.

## Vzor záznamu (není požadavek, nevyčerpává ID)

```markdown
## FR-001

- Název: Stručný lidský název.
- Popis: Co projekt dělá z pohledu uživatele, provozu nebo jiného modulu.
- Původ: Kdo nebo co požadavek vzneslo (uživatel, T-xxx, D-xxx).
- Stav: návrh
- Schváleno: (po schválení) RRRR-MM-DD, kdo.
- AC:
  - AC-001.1: Podmínky: výchozí stav nebo vstup. Výsledek: pozorovatelné chování. Ověření: test, postup nebo měření.

## NFR-001

- Název: Stručný lidský název.
- Popis: Měřitelná vlastnost: hodnota a podmínky měření.
- Původ: Kdo nebo co požadavek vzneslo.
- Stav: návrh
- Schváleno: (po schválení) RRRR-MM-DD, kdo.
- AC: (jen když měření není v popisu)
```

## Mimo rozsah

- Administrace klientských webů a interní agenda.
- Automatický zápis poptávek do Notionu.
- Online platby na tomto webu kromě prodeje voucherů na Bobovy služby (FR-012).

## Předpoklady

- Vzhled webu, voucheru a obou konfigurátorů i nové logo vznikne v Artifacts a schválí ho Bob. Práce na UI na ně čeká.
- Do spuštění se pracuje s ukázkovými daty (recenze, video, fotky, čísla). Před spuštěním je nahradí skutečná data (T-001H, T-002).
- Výběr nejlepších projektů určí Bob `[DOPLNIT]`.
- Služba pro rezervaci hovoru se vybere v návrhu FR-016.
- Případová studie CarElectronic potřebuje skutečná čísla a souhlas majitele s citátem, fotkou a videem `[DOPLNIT]`.
- Systémové jádro stojí 7 900 Kč podle ceníku. Údaj 4 900 Kč v zadání kalkulačky je překlep.

## Záznamy

## FR-001

- Název: Kalkulačka podle ceníku.
- Popis: Návštěvník zvolí obor, typ webu, rozsah, moduly, doplňky, grafiku a reklamu, péči, platbu a spěch. Uvidí cenu jednorázově, ročně, měsíčně a za první rok. Žádné vymyšlené slevy ani cenové rozmezí.
- Původ: Bob, D-001, D-002.
- Stav: schváleno
- Schváleno: 2026-12-25, Bob.
- AC:
  - AC-001.1: Podmínky: šest kontrolních příkladů ze zadání kalkulačky v2. Výsledek (jednorázově / ročně / měsíčně / první rok): START 9 900 / 6 000 / 0 / 15 900; Služby s PÉČE 52 900 / 12 000 / 2 490 / 94 780; Ubytování se 2 jazyky 68 800 / 12 000 / 0 / 80 800; BYZNYS předplatné, Launch kit a OBSAH 3 990 / 0 / 6 480 / 81 750; BYZNYS s vouchery a spěchem 69 200 / 12 000 / 0 / 81 200; Restaurace 36 900 / 6 000 / 0 / 42 900. Ověření: jednotkové testy.
  - AC-001.2: Podmínky: předplatné BYZNYS a AI chatbot. Výsledek: jednorázově 12 900 Kč, měsíčně 1 990 Kč. Ověření: jednotkový test.
  - AC-001.3: Podmínky: BYZNYS, lokální SEO a automat na recenze. Výsledek: za obě položky 9 900 Kč; v oborovém balíčku Služby se úspora 1 900 Kč nepřičte. Ověření: jednotkové testy.
  - AC-001.4: Podmínky: vouchery nebo e-shop a platební brána. Výsledek: brána se neúčtuje. Ověření: jednotkový test.

## FR-002

- Název: Spolehlivé odeslání poptávky.
- Popis: Poptávka z kalkulačky i formuláře se uloží s cenou spočítanou na serveru a verzí ceníku.
- Původ: Bob, D-003.
- Stav: schváleno
- Schváleno: 2026-12-25, Bob.
- AC:
  - AC-002.1: Podmínky: požadavek s podvrženou cenou. Výsledek: uloží se cena spočítaná na serveru z výběru. Ověření: test serverové akce.
  - AC-002.2: Podmínky: selže databáze i e-mail. Výsledek: návštěvník uvidí chybu a jiný kontakt, vyplněné údaje zůstanou. Ověření: test se simulovaným výpadkem.
  - AC-002.3: Podmínky: migrace je nasazená a běží web z `main`. Výsledek: poptávka ze starého webu se dál uloží. Ověření: zkušební poptávka.
  - AC-002.4: Podmínky: poptávka se uloží, ale e-mail Bobovi neodejde. Výsledek: neodeslaný e-mail se později pošle znovu, a to jen jednou. Ověření: test se simulovaným výpadkem e-mailu.

## FR-003

- Název: E-maily k poptávce.
- Popis: Zákazník i Bob dostanou souhrn výběru s cenou jednorázově, ročně, měsíčně a za první rok a s informací, že Bob není plátce DPH.
- Původ: Bob.
- Stav: schváleno
- Schváleno: 2026-12-25, Bob.
- AC:
  - AC-003.1: Podmínky: odeslaná zkušební poptávka. Výsledek: oba e-maily mají stejné ceny jako kalkulačka. Ověření: porovnání doručených e-mailů.

## FR-004

- Název: Prodejní homepage.
- Popis: Sekce v pořadí hero, reference, obory, přínosy, proces, případová studie, ceník, kalkulačka, FAQ, o mně, závěrečné CTA s formulářem, patička.
- Původ: Bob.
- Stav: schváleno
- Schváleno: 2026-12-25, Bob.
- AC:
  - AC-004.1: Podmínky: mobil a desktop. Výsledek: sekce jsou v daném pořadí a z hero vede CTA na kalkulačku. Ověření: ruční kontrola.
  - AC-004.2: Podmínky: chybí skutečná čísla nebo souhlas k případové studii. Výsledek: sekce se nezobrazí. Ověření: ruční kontrola.

## FR-005

- Název: Stránka ceníku.
- Popis: `/cenik` ukazuje balíčky, moduly, doplňky, péči a oborové balíčky.
- Původ: Bob.
- Stav: schváleno
- Schváleno: 2026-12-25, Bob.
- AC:
  - AC-005.1: Podmínky: změna ceny v configu. Výsledek: změní se v ceníku, kalkulačce i strukturovaných datech. Ověření: test nad společným configem.

## FR-006

- Název: Landing stránky služeb.
- Popis: `/tvorba-webu-liberec`, `/web-pro-penzion`, `/web-pro-restauraci`, `/web-pro-salon-a-autoservis`, `/darkove-poukazy-online` a `/mobilni-aplikace` mají vlastní texty, FAQ a předvyplněnou kalkulačku.
- Původ: Bob.
- Stav: schváleno
- Schváleno: 2026-12-25, Bob.
- AC:
  - AC-006.1: Podmínky: každá ze šesti adres. Výsledek: vlastní H1, metadata a FAQ, kalkulačka má předvolbu dané služby a adresa je v sitemapě. Ověření: průchod všech adres.

## FR-007

- Název: Výběr nejlepších projektů s vlastní stránkou.
- Popis: Web ukazuje jen vybrané nejlepší projekty. Každý má výraznou sekci v přehledu a vlastní stránku `/reference/[slug]`. Vlastní a soutěžní projekty jsou oddělené od klientských.
- Původ: Bob.
- Stav: schváleno
- Schváleno: 2026-12-25, Bob.
- AC:
  - AC-007.1: Podmínky: reference na homepage. Výsledek: každá otevře svůj detail, neznámá adresa vrátí 404. Ověření: průchod odkazů.

## FR-008

- Název: Nové logo.
- Popis: Nové logo nahradí staré na webu, v loaderu, e-mailech, faviconě a OG obrázku.
- Původ: Bob.
- Stav: schváleno
- Schváleno: 2026-12-25, Bob.
- AC:
  - AC-008.1: Podmínky: dodané nové logo. Výsledek: staré logo nikde nezůstalo. Ověření: hledání v kódu a kontrola všech míst.

## FR-009

- Název: Barvy, které se samy kreslí.
- Popis: Zelená se sama nakreslí při načítání (tah logem), při scrollu (podtržení, plochy a linky mezi sekcemi) a při přechodu mezi stránkami. Na mobilu je verze odlehčená.
- Původ: Bob.
- Stav: schváleno
- Schváleno: 2026-12-25, Bob.
- AC:
  - AC-009.1: Podmínky: zapnuté `prefers-reduced-motion`. Výsledek: obsah i barvy jsou vidět hned, bez pohybu. Ověření: ruční kontrola.
  - AC-009.2: Podmínky: animace právě běží. Výsledek: text jde číst a na CTA jde kliknout. Ověření: ruční kontrola na mobilu.
  - AC-009.3: Podmínky: první načtení webu. Výsledek: kreslení loga nezdrží obsah, který už je připravený. Ověření: porovnání LCP s loaderem a bez něj.

## FR-010

- Název: Konfigurátor voucheru pro podniky.
- Popis: Majitel podniku si navrhne dárkový voucher se živým náhledem (šablona, logo, barvy, texty, hodnota nebo služba, platnost), vyzkouší ukázku nákupu a ověření kódu a poptá design nebo prodej voucherů online. Vzniká po homepage a ceníku.
- Původ: Bob.
- Stav: schváleno
- Schváleno: 2026-12-25, Bob.
- AC:
  - AC-010.1: Podmínky: změna libovolného údaje. Výsledek: náhled obou stran se hned změní. Ověření: ruční kontrola na mobilu a desktopu.
  - AC-010.2: Podmínky: stažené PDF a ukázkový kód. Výsledek: jsou zřetelně označené jako vzor a nejdou uplatnit. Ověření: kontrola PDF a ukázky ověření.
  - AC-010.3: Podmínky: odeslaná poptávka. Výsledek: Bob dostane návrh voucheru a cenu podle ceníku. Ověření: zkušební poptávka.

## FR-011

- Název: Konfigurátor softwaru.
- Popis: Samostatná stránka, kde návštěvník začne od cíle, zapíná funkce v živé maketě webu a administrace a vidí cenu i orientační termín. Návrh jde uložit, sdílet odkazem, porovnat ve dvou variantách, stáhnout jako PDF a poptat. Vzniká po homepage a ceníku.
- Původ: Bob.
- Stav: schváleno
- Schváleno: 2026-12-25, Bob.
- AC:
  - AC-011.1: Podmínky: stejný výběr v kalkulačce a konfigurátoru. Výsledek: stejná cena, výběr se mezi nimi přenese. Ověření: test nad společným výpočtem a průchod.
  - AC-011.2: Podmínky: zapnutá funkce. Výsledek: objeví se v maketě a změní cenu. Ověření: průchod všech modulů.
  - AC-011.3: Podmínky: odkaz otevřený v jiném prohlížeči. Výsledek: načte se stejný návrh s cenou podle aktuálního ceníku. Ověření: ruční kontrola.

## FR-012

- Název: Prodej voucherů na Bobovy služby.
- Popis: Návštěvník koupí voucher na Bobovy služby jako dárek. Platební brána, evidence kódů, platnost a obchodní podmínky se určí v návrhu. Vzniká až po FR-010.
- Původ: Bob.
- Stav: návrh
- AC:
  - AC-012.1: Podmínky: zaplacený voucher. Výsledek: kupující dostane PDF s unikátním kódem, který jde uplatnit jen jednou. Ověření: zkušební platba a dvojí uplatnění.

## FR-013

- Název: Náhled projektu u kurzoru.
- Popis: Projekty jsou velký seznam názvů. Po najetí myší se u kurzoru ukáže čtvereček s náhledem daného projektu. Bez myši je náhled přímo u projektu.
- Původ: Bob.
- Stav: schváleno
- Schváleno: 2026-12-25, Bob.
- AC:
  - AC-013.1: Podmínky: přejíždění myší mezi projekty. Výsledek: čtvereček sleduje kurzor, ukazuje správný projekt a nebrání kliknutí. Ověření: ruční kontrola na desktopu.
  - AC-013.2: Podmínky: dotykové zařízení nebo ovládání klávesnicí. Výsledek: náhled i odkaz jsou dostupné bez myši. Ověření: ruční kontrola na telefonu a klávesnicí.

## FR-014

- Název: Recenze klientů mezi projekty.
- Popis: Mezi projekty jsou recenze s fotkou, jménem, podnikem a textem. Když klient natočil video, jde ho přehrát přímo u recenze.
- Původ: Bob.
- Stav: schváleno
- Schváleno: 2026-12-25, Bob.
- AC:
  - AC-014.1: Podmínky: recenze bez videa a s videem. Výsledek: tlačítko videa je jen tam, kde video existuje, a video se načte až po kliknutí. Ověření: ruční kontrola a síťové požadavky.
  - AC-014.2: Podmínky: klient nedal souhlas nebo recenze není skutečná. Výsledek: recenze na webu není. Ověření: kontrola proti souhlasům před spuštěním.

## FR-015

- Název: Vizuální identita.
- Popis: Logo jako symbol z písmen B a C nakreslitelný jedním tahem, limetkově zelená, písma a krátký manuál. K tomu vizitky, podpis e-mailu, šablony na sítě, šablona nabídky a dokumentů, vlastní voucher, leták a QR stojánek. Podoba vzniká v Artifacts.
- Původ: Bob, D-005.
- Stav: schváleno
- Schváleno: 2026-12-25, Bob.
- AC:
  - AC-015.1: Podmínky: symbol v 16 × 16 px, jednobarevně, na bílé, černé a zelené. Výsledek: je rozpoznatelný. Ověření: vizuální kontrola všech variant.
  - AC-015.2: Podmínky: symbol bez jména i se jménem. Výsledek: obě verze fungují samostatně a jméno jde později rozšířit bez změny symbolu. Ověření: ukázka obou verzí v manuálu.
  - AC-015.3: Podmínky: text na limetkové a limetková na bílé. Výsledek: text na limetkové je černý s kontrastem aspoň 4,5 : 1 a limetková se na bílé nepoužívá jako barva textu. Ověření: měření kontrastu.

## FR-016

- Název: Kontakt telefonem, hovorem a e-mailem.
- Popis: Telefon je v hlavičce a na mobilu jde vytočit klepnutím. Tlačítko na 20min hovor otevře výběr termínu. E-mail zůstává jako dnes: viditelná adresa a formulář, který pošle zprávu Bobovi a potvrzení odesílateli.
- Původ: Bob.
- Stav: schváleno
- Schváleno: 2026-12-25, Bob.
- AC:
  - AC-016.1: Podmínky: mobil. Výsledek: klepnutí na telefon nabídne hovor. Ověření: ruční kontrola.
  - AC-016.2: Podmínky: vybraný volný termín. Výsledek: Bob i zájemce dostanou potvrzení. Ověření: zkušební rezervace.
  - AC-016.3: Podmínky: rezervační služba nejde načíst. Výsledek: zůstane telefon, e-mail a formulář. Ověření: zablokování služby v prohlížeči.
  - AC-016.4: Podmínky: odeslaný kontaktní formulář. Výsledek: zpráva se uloží, Bob ji dostane e-mailem a odesílateli přijde potvrzení. Ověření: zkušební zpráva.

## FR-017

- Název: Panel, který vyroste z tlačítka.
- Popis: Mobilní menu se otevře kruhem z hamburgeru. Na desktopu jsou odkazy stále vidět a stejným pohybem se z tlačítka „Spočítat cenu“ otevře boční panel s rychlou kalkulačkou. Napřed běží limetková vlna, za ní černý panel, potom postupně vyplave obsah. Vzor: I-009.
- Původ: Bob.
- Stav: schváleno
- Schváleno: 2026-12-25, Bob.
- AC:
  - AC-017.1: Podmínky: klepnutí na hamburger na mobilu a na „Spočítat cenu“ na desktopu. Výsledek: kruh vychází ze středu stisknutého tlačítka a zavření běží zpět do něj. Ověření: ruční kontrola.
  - AC-017.2: Podmínky: otevřený panel. Výsledek: fokus zůstane v panelu, stránka pod ním se neposouvá, Escape a klepnutí mimo ho zavřou a fokus se vrátí na tlačítko. Ověření: ovládání klávesnicí a na telefonu.
  - AC-017.3: Podmínky: animace otevírání právě běží. Výsledek: na odkazy a kalkulačku jde hned kliknout a panel jde zavřít. Ověření: ruční kontrola na mobilu.
  - AC-017.4: Podmínky: zapnuté `prefers-reduced-motion`. Výsledek: panel se objeví bez pohybu. Ověření: ruční kontrola.
  - AC-017.5: Podmínky: výběr v bočním panelu. Výsledek: stejná cena jako v kalkulačce na homepage a výběr se do ní přenese. Ověření: test nad společným výpočtem a průchod.

## NFR-001

- Název: Rychlost a kvalita na mobilu.
- Popis: Lighthouse na mobilu aspoň 90 ve všech čtyřech kategoriích. Medián ze 3 měření nasazeného náhledu na homepage, `/cenik` a jedné landing stránce.
- Původ: Bob.
- Stav: schváleno
- Schváleno: 2026-12-25, Bob.