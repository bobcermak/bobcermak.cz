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
- Podoba, kterou popisují FR-004, FR-005, FR-007, FR-010, FR-013, FR-012, FR-017 až FR-019 a FR-022 až FR-027, je v prototypu v Artifacts, který Bob schválil 2026-12-26 (T-088H).
- Oborové balíčky zůstávají, reklama a plán RŮST se nenabízí a stránky z FR-006 vzniknou až po spuštění (D-036).
- Do spuštění se pracuje s ukázkovými daty (recenze, video, fotky, čísla). Před spuštěním je nahradí skutečná data (T-050H, T-052).
- Hlavní projekt je CarElectronic (D-012). Zbytek výběru určí Bob `[DOPLNIT]`.
- Případová studie CarElectronic potřebuje skutečná čísla a souhlas majitele s citátem, fotkou a videem `[DOPLNIT]`.
- Systémové jádro stojí 7 900 Kč podle ceníku (D-033). Údaj 4 900 Kč v zadání kalkulačky je překlep.

## Záznamy

## FR-001

- Název: Kalkulačka podle ceníku.
- Popis: Návštěvník zvolí, co potřebuje, základ, rozsah, funkce, doplňky, grafiku, péči, platbu a spěch. Uvidí cenu jednorázově, ročně, měsíčně a za první rok. Žádné vymyšlené slevy ani cenové rozmezí.
- Původ: Bob, D-001, D-002, D-011.
- Stav: schváleno
- Schváleno: 2026-12-25, Bob, doplněno 2026-12-28, Bob.
- AC:
  - AC-001.1: Podmínky: šest kontrolních příkladů ze zadání kalkulačky v2 v cenách podle D-033. Výsledek (jednorázově / ročně / měsíčně / první rok): START 9 900 / 6 000 / 0 / 15 900; Služby s PÉČE 52 900 / 12 000 / 2 490 / 94 780; Ubytování se 2 jazyky 68 800 / 12 000 / 0 / 80 800; Restaurace 36 900 / 6 000 / 0 / 42 900; BYZNYS předplatné, Launch kit a OBSAH 3 990 / 0 / 6 480 / 81 750; BYZNYS s vouchery a spěchem 69 200 / 12 000 / 0 / 81 200. Ověření: jednotkové testy.
  - AC-001.2: Podmínky: předplatné BYZNYS a AI chatbot. Výsledek: jednorázově 12 900 Kč, měsíčně 1 990 Kč. Ověření: jednotkový test.
  - AC-001.3: Podmínky: BYZNYS, lokální SEO a automat na recenze. Výsledek: za obě položky 9 900 Kč; v oborovém balíčku Služby se úspora 1 900 Kč nepřičte. Ověření: jednotkové testy.
  - AC-001.4: Podmínky: vouchery nebo e-shop a platební brána. Výsledek: brána se neúčtuje. Ověření: jednotkový test.
  - AC-001.5: Podmínky: vybraný základ a „Pokračovat na funkce“. Výsledek: otevře se výběr funkcí pro daný základ, cena i rozpad položek se mění hned a jde se vrátit bez ztráty základu. Ověření: průchod všech základů.
  - AC-001.6: Podmínky: „Poslat s touto cenou“. Výsledek: kalkulačka se zeptá na e-mail, nepovinnou poznámku a souhlas a poptávku odešle s výběrem i cenou (D-016, D-050). Ověření: ruční kontrola na mobilu a desktopu.
  - AC-001.7: Podmínky: „Chci systém“ bez funkce a pak jen Přehled poptávek. Výsledek: nejdřív „od 45 700 Kč“ a jde pokračovat i odeslat bez funkce (D-067), s funkcí přesně 45 700 Kč. Ověření: jednotkový test a průchod.
  - AC-001.8: Podmínky: Restaurace s vizitkami a voucherem, Služby se SEO a Ubytování se 2 jazyky. Výsledek: 40 880, 59 800 a 68 800 Kč, žádná položka není ve dvou zvýhodněních. Restaurace se spěchem stojí 43 300 Kč. Restaurace s rezervacemi termínů, e-shopem a slevou 5 % stojí 83 970 Kč, protože sleva vyjde lépe než balíček. Ověření: jednotkové testy.
  - AC-001.9: Podmínky: START se 4 stránkami, START se spěchem, předplatné s funkcí systému, předplatné se spěchem. Výsledek: volba řekne důvod a nabídne řešení, spěch se u START nenabízí (D-049), server neplatný výběr odmítne. Ověření: průchod a test serverové akce.
  - AC-001.10: Podmínky: třetí krok na 390 a 1440 px. Výsledek: stránky, spěch, péče a platba mění cenu hned a cena jednorázově, ročně, měsíčně a za první rok je pořád vidět. Ověření: průchod webem.

## FR-002

- Název: Spolehlivé odeslání poptávky.
- Popis: Poptávka z kalkulačky a konfigurátorů se uloží s cenou spočítanou na serveru a verzí ceníku. Dotaz z formuláře se uloží bez ceny.
- Původ: Bob, D-003.
- Stav: schváleno
- Schváleno: 2026-12-25, Bob, doplněno 2026-12-28, Bob.
- AC:
  - AC-002.1: Podmínky: požadavek s podvrženou nebo zastaralou cenou. Výsledek: nic se neuloží, návštěvník dostane k potvrzení cenu ze serveru a po potvrzení se uloží ta. Ověření: test serverové akce, i se dvěma verzemi ceníku.
  - AC-002.2: Podmínky: selže databáze i e-mail. Výsledek: návštěvník uvidí chybu a jiný kontakt, vyplněné údaje zůstanou. Ověření: test se simulovaným výpadkem.
  - AC-002.3: Podmínky: migrace je nasazená a běží web z `main`. Výsledek: poptávka ze starého webu se dál uloží. Ověření: zkušební poptávka.
  - AC-002.4: Podmínky: poptávka se uloží, ale e-mail Bobovi neodejde. Výsledek: neodeslaný e-mail se později pošle znovu, a to jen jednou. Ověření: test se simulovaným výpadkem e-mailu.
  - AC-002.5: Podmínky: dvojí kliknutí, nový pokus po vypršení a nový pokus po obnovení stránky. Výsledek: jeden řádek v databázi a jeden e-mail Bobovi i zákazníkovi. Ověření: průchod s místním serverem.
  - AC-002.6: Podmínky: databáze nebo Resend neodpoví vůbec. Výsledek: odeslání skončí do 15 s úspěchem nebo chybou s jiným kontaktem, výběr zůstane. Ověření: průchod s místním serverem, který neodpovídá.
  - AC-002.7: Podmínky: volání kontroly neodeslaných bez klíče, se špatným klíčem, veřejný klíč na tabulku poptávek a na tabulku s otiskem, zápis `owner_notified_at` veřejným klíčem. Výsledek: nic se nepřečte ani nezapíše. Ověření: test migrací.
  - AC-002.8: Podmínky: skryté pole vyplní prohlížeč. Výsledek: návštěvník uvidí chybu s telefonem a e-mailem, ne úspěch. Ověření: test serverové akce.
  - AC-002.9: Podmínky: poptávka se základem START, BYZNYS, aplikace a jen grafika a výběr všech položek k BYZNYS. Výsledek: každá se uloží, uloží se i poptávka se starými hodnotami. Ověření: test migrací.
  - AC-002.10: Podmínky: poptávka čeká na e-mail Bobovi déle než hodinu a pak odejde. Výsledek: kontrolní adresa hlásí nejdřív chybu a potom v pořádku, bez údajů o poptávce. Ověření: průchod s místním serverem a test migrací.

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
- Popis: Hero se seznamem služeb, co postavím, čísla, projekty včetně vlastních a soutěžních, přínosy, jak to půjde, případová studie s recenzí, kolik to stojí, kalkulačka, časté otázky, o mně, kontakt s formulářem na dotazy, patička. Pořadí určuje schválený prototyp.
- Původ: Bob, D-010 až D-012, D-014 až D-018.
- Stav: schváleno
- Schváleno: 2026-12-25, Bob, doplněno 2026-12-29, Bob.
- AC:
  - AC-004.1: Podmínky: mobil a desktop. Výsledek: sekce jsou v daném pořadí a z hero vede CTA na kalkulačku. Ověření: ruční kontrola.
  - AC-004.2: Podmínky: chybí skutečná čísla nebo souhlas k případové studii. Výsledek: sekce se nezobrazí. Ověření: ruční kontrola.
  - AC-004.3: Podmínky: patička. Výsledek: obsahuje jen položky z D-018, tlačítko Nahoru vrátí stránku na začátek. Sídlo, zápis v rejstříku a informace o DPH jsou v obchodních podmínkách. Ověření: ruční kontrola.
  - AC-004.4: Podmínky: každé tlačítko a odkaz na stránce. Výsledek: něco udělá, nikde není tlačítko bez akce. Ověření: průchod všech prvků myší a klávesnicí.
  - AC-004.5: Podmínky: šířka 390 až 2560 px, výška od 640 px. Výsledek: okno v hero sahá na desktopu k pravému kraji, nic se nepřekrývá ani neposouvá do strany. Ověření: snímky v šesti rozměrech.
  - AC-004.6: Podmínky: build pro živý web s nedodanými recenzemi, čísly a citátem. Výsledek: na žádné stránce není ukázkový údaj ani `[DOPLNIT]`, mimo živý web je každý ukázkový údaj označený v kódu, bez viditelného popisku. Ověření: test vygenerovaných stránek.
  - AC-004.7: Podmínky: vypnutý JavaScript, nebo skript stránky selže. Výsledek: celý text, ceny, telefon a e-mail jsou vidět a odkazy fungují. Ověření: průchod s vypnutým JavaScriptem.

## FR-005

- Název: Stránka ceníku.
- Popis: `/cenik` ukazuje balíčky, moduly, doplňky, péči a oborové balíčky.
- Původ: Bob.
- Stav: schváleno
- Schváleno: 2026-12-25, Bob, doplněno 2026-12-29, Bob.
- AC:
  - AC-005.1: Podmínky: změna ceny v configu. Výsledek: změní se v ceníku, kalkulačce i strukturovaných datech. Ověření: test nad společným configem.
  - AC-005.2: Podmínky: stránka ceníku. Výsledek: je na ní každá položka ceníku i oborové balíčky a v textech není žádná ručně napsaná částka. Ověření: test nad daty stránky.

## FR-006

- Název: Landing stránky služeb.
- Popis: `/tvorba-webu-liberec`, `/web-pro-penzion`, `/web-pro-restauraci`, `/web-pro-salon-a-autoservis`, `/darkove-poukazy-online` a `/mobilni-aplikace` mají vlastní texty, FAQ a předvyplněnou kalkulačku. Vzniknou až po spuštění nového webu (D-036).
- Původ: Bob.
- Stav: schváleno
- Schváleno: 2026-12-25, Bob.
- AC:
  - AC-006.1: Podmínky: každá ze šesti adres. Výsledek: vlastní H1, metadata a FAQ, kalkulačka má předvolbu dané služby a adresa je v sitemapě. Ověření: průchod všech adres.

## FR-007

- Název: Výběr nejlepších projektů s vlastní stránkou.
- Popis: Web ukazuje jen vybrané nejlepší projekty. Každý má výraznou sekci v přehledu a vlastní stránku `/projekty/[slug]` (D-058). Vlastní a soutěžní projekty jsou oddělené od klientských.
- Původ: Bob.
- Stav: schváleno
- Schváleno: 2026-12-25, Bob, doplněno 2026-12-29, Bob.
- AC:
  - AC-007.1: Podmínky: reference na homepage. Výsledek: každá otevře svůj detail, neznámá adresa vrátí 404. Ověření: průchod odkazů.
  - AC-007.2: Podmínky: barvy každého projektu. Výsledek: text má kontrast aspoň 4,5 : 1. Ověření: test nad daty projektů.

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
- Popis: Majitel podniku ukáže svou představu o dárkovém voucheru v náčrtu se živým náhledem (šablona, logo, barvy, texty, hodnota nebo služba, platnost), vyzkouší ukázku nákupu a ověření kódu a pošle zadání na design nebo prodej voucherů online. Hotový voucher navrhuje Bob a stránka to říká hned nahoře i u náhledu. Vzniká po homepage a ceníku.
- Původ: Bob.
- Stav: schváleno
- Schváleno: 2026-12-25, Bob, doplněno 2026-12-29, Bob.
- AC:
  - AC-010.1: Podmínky: změna libovolného údaje. Výsledek: náhled obou stran se hned změní. Ověření: ruční kontrola na mobilu a desktopu.
  - AC-010.2: Podmínky: náhled a ukázkový kód. Výsledek: jsou zřetelně označené jako náčrt a vzor, kód nejde uplatnit a náčrt nejde stáhnout. Ověření: kontrola stránky a ukázky ověření.
  - AC-010.3: Podmínky: odeslaná poptávka, i po změně textu mezi dvěma pokusy a s opožděným e-mailem. Výsledek: Bob dostane poslední zadání voucheru a cenu podle ceníku, opožděný e-mail řekne, že zákazník nahrál logo. Ověření: test akce, test migrací a zkušební poptávka.
  - AC-010.4: Podmínky: volba „Jen návrh“ a „Prodej na webu“. Výsledek: 2 490 Kč a od 60 190 Kč, na stránce i v e-mailu. Ověření: jednotkový test a průchod.
  - AC-010.5: Podmínky: logo v PNG, SVG, logo na horní hranici velikosti, moc velký soubor a soubor, který není obrázek. Výsledek: Bob dostane logo jako PNG v příloze, nevhodný soubor se odmítne s důvodem a zbytek náčrtu zůstane. Ověření: test akce a průchod.

## FR-011

- Název: Konfigurátor softwaru.
- Popis: Samostatná stránka, kde návštěvník začne od cíle, zapíná funkce v živé maketě webu a administrace a vidí cenu i orientační termín. Návrh jde uložit, sdílet odkazem, porovnat ve dvou variantách, stáhnout jako PDF a poptat. Vzniká po homepage a ceníku.
- Původ: Bob.
- Stav: zrušeno, Bob konfigurátor webu nechce (D-020)
- Schváleno: 2026-12-25, Bob.
- AC:
  - AC-011.1: Podmínky: stejný výběr v kalkulačce a konfigurátoru. Výsledek: stejná cena, výběr se mezi nimi přenese. Ověření: test nad společným výpočtem a průchod.
  - AC-011.2: Podmínky: zapnutá funkce. Výsledek: objeví se v maketě a změní cenu. Ověření: průchod všech modulů.
  - AC-011.3: Podmínky: odkaz otevřený v jiném prohlížeči. Výsledek: načte se stejný návrh s cenou podle aktuálního ceníku. Ověření: ruční kontrola.

## FR-012

- Název: Prodej voucherů na Bobovy služby.
- Popis: Návštěvník koupí voucher na Bobovy služby jako dárek. Ve třech krocích vybere hodnotu nebo službu, vzhled a věnování, a nakonec vidí, co bude dál. Platí se QR platbou na účet. Bob příchozí platbu potvrdí odkazem v e-mailu a tím hned odejde voucher s fakturou, voucher platí 12 měsíců od zaplacení (D-053). Voucher jde použít jednou a nepoužitý do 14 dní od doručení vrátit (D-061), fakturu vystaví web (D-060). Objednávky Bob spravuje přes tajnou adresu z e-mailu (D-062). Vzniká až po FR-010.
- Původ: Bob.
- Stav: schváleno
- Schváleno: 2026-12-29, Bob.
- AC:
  - AC-012.1: Podmínky: Bob potvrdí příchozí platbu. Výsledek: hned a jen jednou odejde e-mail s voucherem v PDF a unikátním kódem, který jde uplatnit jen jednou, a s fakturou. Ověření: zkušební objednávka, dvojí potvrzení platby a dvojí uplatnění.
  - AC-012.2: Podmínky: objednávka částky i služby, dvojí kliknutí, změna částky po nepovedeném pokusu a podvržená cena. Výsledek: jedna objednávka s posledními údaji a cenou ze serveru, QR platba nese správný účet, částku a variabilní symbol. Ověření: test akce, přečtení QR kódu testem a na živém webu načtení bankovní aplikací (T-068).
  - AC-012.3: Podmínky: otevření odkazu z e-mailu bez klepnutí, neplatný token, přímé volání tlačítka jen s `id` objednávky a volání databáze veřejným klíčem. Výsledek: nic se nezmění a nic se neukáže. Ověření: test stránky a test migrací.
  - AC-012.4: Podmínky: výpadek databáze při objednávce, výpadek e-mailu Bobovi, kupujícímu a při doručení voucheru. Výsledek: bez uložení se platba neukáže, neodeslaný e-mail se pošle znovu nebo ho jde poslat tlačítkem a kód ani číslo faktury se nezmění. Ověření: průchod s místním serverem.
  - AC-012.5: Podmínky: voucher pro obdarovaného. Výsledek: obdarovaný dostane voucher bez faktury, kupující kopii voucheru a fakturu. Ověření: zkušební objednávka.
  - AC-012.6: Podmínky: stránka před objednáním. Výsledek: je na ní cena, platnost, jedno použití, vrácení do 14 dní od doručení a odkaz na podmínky, tlačítko říká, že jde o placenou objednávku. Ověření: ruční kontrola.
  - AC-012.7: Podmínky: na živém webu chybí účet, chybí klíče, web není živý. Výsledek: bez účtu nebo klíčů prodej není vidět a server objednávku odmítne, bez účtu dál funguje správa prodaných voucherů, mimo živý web má objednávka začátek `TEST` a nejde zaplatit. Ověření: test akce a průchod.
  - AC-012.8: Podmínky: vrácený voucher, uplatnění po platnosti a dvě faktury za sebou i současně. Výsledek: vrácený kód neplatí, po platnosti stránka upozorní a čísla faktur jdou po sobě bez děr. Ověření: test migrací.
  - AC-012.9: Podmínky: roboti a opakované objednávky z jedné IP. Výsledek: po limitu nevznikne objednávka ani e-mail a návštěvník vidí důvod, objednávka s vyplněnou firmou projde. Ověření: test akce.
  - AC-012.10: Podmínky: „Poslat znovu“ do 24 hodin na stejnou i opravenou adresu. Výsledek: e-mail skutečně odejde se stejným kódem a fakturou. Ověření: test s místním serverem.
  - AC-012.11: Podmínky: platba přijatá 31. 12. a potvrzená 3. 1., kliknutí 1. 1. v 0:30. Výsledek: datum úhrady a platnost jsou podle dne přijetí, číslo faktury podle roku vystavení v českém čase. Ověření: jednotkový test.

## FR-013

- Název: Náhled projektu u kurzoru.
- Popis: Projekty jsou velký seznam názvů. Po najetí myší limetkový štětec u kurzoru vybarví náhled daného projektu. Bez myši je náhled přímo u projektu.
- Původ: Bob.
- Stav: schváleno
- Schváleno: 2026-12-25, Bob.
- AC:
  - AC-013.1: Podmínky: přejíždění myší mezi projekty. Výsledek: náhled sleduje kurzor, ukazuje správný projekt a nebrání kliknutí. Ověření: ruční kontrola na desktopu.
  - AC-013.2: Podmínky: dotykové zařízení nebo ovládání klávesnicí. Výsledek: náhled i odkaz jsou dostupné bez myši. Ověření: ruční kontrola na telefonu a klávesnicí.

## FR-014

- Název: Recenze klientů mezi projekty.
- Popis: Mezi projekty jsou recenze s fotkou, jménem, podnikem a textem. Když klient natočil video, jde ho přehrát přímo u recenze.
- Původ: Bob.
- Stav: schváleno
- Schváleno: 2026-12-25, Bob.
- AC:
  - AC-014.1: Podmínky: recenze bez videa a s videem. Výsledek: na živém webu je tlačítko videa jen tam, kde video existuje, a video se načte až po kliknutí. Ověření: ruční kontrola a síťové požadavky.
  - AC-014.2: Podmínky: klient nedal souhlas nebo recenze není skutečná. Výsledek: recenze na webu není. Ověření: kontrola proti souhlasům před spuštěním.

## FR-015

- Název: Vizuální identita.
- Popis: Logo jako symbol z písmen B a C nakreslitelný jedním tahem, limetkově zelená, písma a krátký manuál. K tomu vizitky, podpis e-mailu, banner a příspěvky na LinkedIn a Instagram, šablony na sítě, vlastní voucher a leták. Podoba vzniká v Artifacts.
- Původ: Bob, D-005, D-010, D-013.
- Stav: schváleno
- Schváleno: 2026-12-25, Bob.
- AC:
  - AC-015.1: Podmínky: symbol v 16 × 16 px, jednobarevně, na bílé, černé a zelené. Výsledek: je rozpoznatelný. Ověření: vizuální kontrola všech variant.
  - AC-015.2: Podmínky: symbol bez jména i se jménem. Výsledek: obě verze fungují samostatně a jméno jde později rozšířit bez změny symbolu. Ověření: ukázka obou verzí v manuálu.
  - AC-015.3: Podmínky: text na limetkové a limetková na bílé. Výsledek: text na limetkové je černý s kontrastem aspoň 4,5 : 1 a limetková se na bílé nepoužívá jako barva textu. Ověření: měření kontrastu.

## FR-016

- Název: Kontakt telefonem, hovorem a e-mailem.
- Popis: Telefon je v menu a v kontaktu, jde vytočit klepnutím. Tlačítko na 20min hovor otevře vlastní okno, kde zájemce vybere den a čas od pondělí do pátku mezi 15:00 a 20:00 a nechá telefon s předvolbou země (výchozí +420). Čas je přání, Bob ho potvrdí (D-031). E-mail zůstává jako dnes: viditelná adresa a formulář na dotazy, který pošle zprávu Bobovi a potvrzení odesílateli. Kontakt ve formuláři je jedno pole na e-mail nebo telefon, u telefonu s předvolbou. Kdo nechá telefon, dostane potvrzení jen na obrazovce a vybere, kdy se mu ve všední den hodí zavolat: 15 až 17 h, 17 až 20 h nebo kdykoliv. Rozepsaný dotaz zůstane v prohlížeči 7 dní.
- Původ: Bob.
- Stav: schváleno
- Schváleno: 2026-12-25, Bob, doplněno 2026-12-29, Bob.
- AC:
  - AC-016.1: Podmínky: mobil. Výsledek: klepnutí na telefon nabídne hovor. Ověření: ruční kontrola.
  - AC-016.2: Podmínky: vybraný den, čas a vyplněný telefon. Výsledek: Bob dostane žádost e-mailem a zájemce vidí, že čas Bob ještě potvrdí. Server odmítne víkend a čas mimo 15:00 až 20:00. Ověření: zkušební žádost a test serverové akce.
  - AC-016.3: Podmínky: žádost o hovor se nepodaří odeslat. Výsledek: okno řekne, co se stalo, údaje zůstanou a nabídne telefon a e-mail. Ověření: simulovaný výpadek.
  - AC-016.4: Podmínky: odeslaný kontaktní formulář. Výsledek: zpráva se uloží, Bob ji dostane e-mailem a odesílateli přijde potvrzení, pokud nechal e-mail. Ověření: zkušební zpráva.
  - AC-016.5: Podmínky: návštěvník rozepíše dotaz, zavře web a do 7 dní se vrátí. Výsledek: text je ve formuláři, jde smazat i vrátit a po odeslání nebo po 7 dnech zmizí. Ověření: průchod formuláře.
  - AC-016.6: Podmínky: dotaz s telefonem včetně cizí předvolby a s neplatným číslem. Výsledek: Bob dostane číslo v mezinárodním tvaru a dobu, kdy volat, návštěvník vidí potvrzení jen na obrazovce, neplatné číslo server odmítne. Ověření: test akce a průchod.
  - AC-016.7: Podmínky: dvojí kliknutí, nový pokus po chybě a server, který neodpoví. Výsledek: Bob má jeden e-mail a databáze jeden řádek, odeslání skončí do 20 s úspěchem nebo chybou s telefonem a e-mailem. Ověření: průchod s místním serverem.
  - AC-016.8: Podmínky: migrace je nasazená a běží starý kód. Výsledek: dotaz ze starého webu se dál uloží, řádek bez e-mailu i telefonu databáze odmítne. Ověření: test migrací.

## FR-017

- Název: Panel, který vyroste z tlačítka.
- Popis: Hlavička má logo a hamburger, obojí je fixní a mění barvu podle podkladu. Na počítači jsou vidět i Projekty, Ceník, Lupa na web a Kontakt, při rolování dolů se schovají do hamburgeru (D-043). Tlačítko „Spočítat cenu“ se na úvodní stránce objeví až pod úvodní obrazovkou, jinde je vidět hned. Menu se z hamburgeru otevře kruhem přes celou obrazovku, na mobilu i desktopu. Stejným pohybem se z tlačítka „Spočítat cenu“ otevře panel s rychlou kalkulačkou. Hamburger tvoří rovné čáry, nakreslí se z nich křížek a zpátky. Napřed běží bílá, černá a limetková vlna, za nimi černý panel, potom postupně vyplave obsah. Menu se vejde na výšku obrazovky a neposouvá se. Vzor: I-009.
- Původ: Bob.
- Stav: schváleno
- Schváleno: 2026-12-25, Bob.
- AC:
  - AC-017.1: Podmínky: klepnutí na hamburger a na „Spočítat cenu“ na mobilu i desktopu. Výsledek: kruh vychází ze středu stisknutého tlačítka a zavření běží zpět do něj. Ověření: ruční kontrola.
  - AC-017.2: Podmínky: otevřený panel. Výsledek: fokus zůstane v panelu, stránka pod ním se neposouvá, Escape a klepnutí mimo ho zavřou a fokus se vrátí na tlačítko. Ověření: ovládání klávesnicí a na telefonu.
  - AC-017.3: Podmínky: animace otevírání právě běží. Výsledek: na odkazy a kalkulačku jde hned kliknout a panel jde zavřít. Ověření: ruční kontrola na mobilu.
  - AC-017.4: Podmínky: zapnuté `prefers-reduced-motion`. Výsledek: panel se objeví bez pohybu. Ověření: ruční kontrola.
  - AC-017.5: Podmínky: výběr v bočním panelu. Výsledek: stejná cena jako v kalkulačce na homepage a výběr se do ní přenese. Ověření: test nad společným výpočtem a průchod.

## FR-018

- Název: Lupa v hero.
- Popis: V hero je místo kurzoru lupa, která pod sklem ukazuje kostru webu. Před položkou seznamu služeb a tlačítkem uhne na stranu. Bez myši se nezobrazí nebo stojí na místě.
- Původ: Bob, D-010.
- Stav: schváleno
- Schváleno: 2026-12-25, Bob.
- AC:
  - AC-018.1: Podmínky: pohyb myší po celém hero včetně krajů. Výsledek: lupa jde plynule za myší a písmo pod sklem je čisté, bez překrytých obrysů. Ověření: ruční kontrola na desktopu.
  - AC-018.2: Podmínky: lupa v klidu. Výsledek: nepřekrývá tlačítka ani text, najetá položka seznamu služeb zůstane čitelná. Ověření: snímky v rozměrech z AC-004.5.

## FR-019

- Název: Kurzor a kreslené najetí.
- Popis: Na celém webu je vlastní kurzor s rohovými závorkami, které se roztáhnou kolem tlačítka. Tužka přes text kreslí jen tam, kam jde kliknout.
- Původ: Bob, D-010.
- Stav: schváleno
- Schváleno: 2026-12-25, Bob.
- AC:
  - AC-019.1: Podmínky: najetí na tlačítko na světlém i tmavém podkladu. Výsledek: závorky obejmou celé tlačítko a jsou vidět. Ověření: ruční kontrola na desktopu.
  - AC-019.2: Podmínky: najetí na text, který není odkaz ani tlačítko. Výsledek: tužka nic nekreslí. Ověření: ruční kontrola na desktopu.

## FR-020

- Název: Projekty jako kniha.
- Popis: Návštěvník listuje vybranými projekty jako knihou. Podobu určí návrh podle Bobových vzorů.
- Původ: Bob.
- Stav: návrh
- AC:
  - AC-020.1: Podmínky: mobil, myš a klávesnice. Výsledek: jde listovat dopředu i zpátky a každý projekt má odkaz na detail. Ověření: ruční kontrola.

## FR-021

- Název: Kontrola webu a systému.
- Popis: Služba pro firmy, které už web nebo systém mají. Bob ho projde a sepíše, co opravit a v jakém pořadí. Kontrola webu stojí 3 900 Kč, kontrola systému od 6 900 Kč. Když opravu udělá Bob, cena kontroly se odečte. Kontrola webu zahrnuje rychlost, zobrazení na telefonu, texty, formuláře a Google. Kontrola systému zahrnuje, co zdržuje, co se dělá ručně, co propojit, zabezpečení a zálohy. Výstupem je seznam oprav podle důležitosti.
- Původ: Bob, D-011, D-022.
- Stav: schváleno
- Schváleno: 2026-12-29, Bob.
- AC:
  - AC-021.1: Podmínky: cena je v ceníku. Výsledek: služba má vlastní stránku a volbu „Chci zkontrolovat web“ v části „Kolik to stojí“ i v kalkulačce, bez ceny se na živém webu neukáže. Ověření: ruční kontrola.

## FR-022

- Název: Přechod mezi stránkami.
- Popis: Limetkový tah štětcem se klikatí přes obrazovku jako v hero, pod ním se vymění stránka a tah pokračuje pryč. Je to jeden pohyb, ne dva.
- Původ: Bob, prototyp v Artifacts.
- Stav: schváleno
- Schváleno: 2026-12-29, Bob.
- AC:
  - AC-022.1: Podmínky: klepnutí na odkaz na jinou stránku, i když se animace nespustí. Výsledek: nová stránka se vždy otevře a starý obsah mezi tahy neproblikne. Ověření: průchod odkazů na desktopu a na telefonu.
  - AC-022.2: Podmínky: nová stránka se do 4 s nenačte, tlačítko Zpět po přechodu i během zakrývání a dvojí klepnutí. Výsledek: tahy nezůstanou přes obrazovku ani neodkryjí nedokončenou stránku, Zpět vrátí předchozí místo a už na něm zůstane, otevře se jen jedna stránka. Ověření: průchod se zpomalenou sítí.

## FR-023

- Název: Potvrzení odeslání.
- Popis: Po odeslání kalkulace, voucheru nebo dotazu se obrazovka přemaluje, nakreslí se fajfka a text řekne, co bude dál.
- Původ: Bob, prototyp v Artifacts.
- Stav: schváleno
- Schváleno: 2026-12-29, Bob.
- AC:
  - AC-023.1: Podmínky: úspěšné odeslání a chyba. Výsledek: potvrzení se ukáže až po úspěchu, při chybě zůstane formulář s údaji. Ověření: zkušební odeslání a simulovaný výpadek.

## FR-024

- Název: Skrytá sleva pod lupou.
- Popis: Pod lupou v hero je schovaná sleva 5 % s kódem. Platí jen z jednorázové ceny, jednou na zákazníka, 30 dní od nalezení a nesčítá se s oborovým balíčkem. Cena po slevě se zaokrouhluje dolů na desetikoruny, 6 900 Kč tedy vyjde na 6 550 Kč (D-038).
- Původ: Bob, prototyp v Artifacts.
- Stav: schváleno
- Schváleno: 2026-12-28, Bob.
- AC:
  - AC-024.1: Podmínky: platná, prošlá a podvržená sleva a výběr, který odpovídá oborovému balíčku. Výsledek: server započítá jen platnou slevu, jen z jednorázové ceny a nikdy spolu s balíčkem, použije levnější z obou. E-mail Bobovi uvede slevu a datum nalezení, opakované použití posoudí Bob (D-048). Ověření: test serverové akce.

## FR-025

- Název: Lupa na web, kontrola zdarma.
- Popis: Návštěvník zadá adresu svého webu a hned uvidí výsledek 8 kontrol: rychlost na telefonu, zobrazení na telefonu, zabezpečené spojení, název a popis pro Google, obrázky, náhled při sdílení, telefon a e-mail na klepnutí. U každé chyby je vysvětlení a co s ní. Stránka řekne, co automat nepozná, a nabídne placenou kontrolu (FR-021). Registrace není potřeba.
- Původ: Bob, prototyp v Artifacts.
- Stav: schváleno
- Schváleno: 2026-12-26, Bob.
- AC:
  - AC-025.1: Podmínky: adresa veřejného webu. Výsledek: všech 8 kontrol skončí výsledkem, nebo přiznáním, že se je nepodařilo provést. Nic se neodhaduje. Ověření: test na webu se známými chybami.
  - AC-025.2: Podmínky: neplatná adresa, nedostupný web, příliš dlouhé čekání. Výsledek: srozumitelná chyba, zadaná adresa zůstane v poli. Ověření: ruční kontrola a simulovaný výpadek.
  - AC-025.3: Podmínky: adresa vnitřní sítě nebo opakované dotazy. Výsledek: server na vnitřní adresy nesahá, a to ani po přesměrování nebo když doména mezi ověřením a spojením změní IP, a počet dotazů omezí na 5 za 10 minut a 20 za den. Ověření: testy s podvrženým překladem domény a s opakovanými dotazy.
  - AC-025.4: Podmínky: Google PageSpeed neodpoví nebo odpovídá příliš dlouho. Výsledek: 6 vlastních kontrol se ukáže, u rychlosti a zobrazení na telefonu je „Nepodařilo se změřit“ a možnost zkusit to znovu, skóre počítá jen změřené kontroly. Ověření: test s nedostupným PageSpeed.
  - AC-025.5: Podmínky: návštěvník nechá e-mail. Výsledek: přijde mu výsledek, uloží se zpráva se zdrojem `lupa` a Bob dostane upozornění. Obsah e-mailu skládá server a návštěvník do něj nedostane vlastní text. Ověření: zkušební odeslání a test s podvrženým výsledkem.
  - AC-025.6: Podmínky: selže e-mail návštěvníkovi, nebo se výsledek nedostane k Bobovi ani uložením, ani kopií. Výsledek: návštěvník se to dozví, výsledek i vyplněný e-mail zůstanou a nové odeslání nevytvoří druhou zprávu. Ověření: simulovaný výpadek.
  - AC-025.7: Podmínky: kontrola bez zadaného e-mailu. Výsledek: v databázi nezůstane adresa webu ani výsledek. Ověření: kontrola databáze.
  - AC-025.8: Podmínky: `prefers-reduced-motion` nebo čtečka obrazovky. Výsledek: průběh je čitelný jako text a výsledek funguje bez animace. Ověření: ruční kontrola.
  - AC-025.9: Podmínky: čtvrté odeslání výsledku na e-mail za den ze stejné IP, nebo stejný výsledek stejnému příjemci podruhé. Výsledek: e-mail neodejde a návštěvník vidí důvod a přímý kontakt. Ověření: test limitu.

## FR-026

- Název: Na telefonu stejný zážitek jako na počítači.
- Popis: Kreslené najetí se na telefonu spustí dotykem a u položky uprostřed obrazovky. Projekty se vybarví při posouvání, logo a hero se animují stejně jako na počítači.
- Původ: Bob, prototyp v Artifacts.
- Stav: schváleno
- Schváleno: 2026-12-29, Bob.
- AC:
  - AC-026.1: Podmínky: dotykové zařízení. Výsledek: každý kreslený efekt z počítače má dotykovou podobu a nezdrží klepnutí ani posouvání. Ověření: ruční kontrola na telefonu.

## FR-027

- Název: Vlastní animace v hero každé stránky.
- Popis: Každá stránka, služba i projekt má v hero vlastní animaci textu a kresby. Homepage má jen lehkou animaci textu. Barva nikdy nezakryje text a stránka se posouvá plynule.
- Původ: Bob, prototyp v Artifacts.
- Stav: schváleno
- Schváleno: 2026-12-29, Bob.
- AC:
  - AC-027.1: Podmínky: načtení každé stránky. Výsledek: text je po celou dobu nad barvou, tlačítka jdou hned stisknout. Ověření: snímky průběhu na mobilu a desktopu.
  - AC-027.2: Podmínky: zapnuté `prefers-reduced-motion`. Výsledek: hotový obsah hned, bez animace a bez plynulého posouvání. Ověření: ruční kontrola.

## FR-028

- Název: Formulářová pole.
- Popis: Pole, do kterého návštěvník klikne, obtáhne pastelka, po odchodu čára zmizí. Chyba zmizí hned, jak je údaj v pořádku. Překlep v doméně e-mailu web nabídne opravit jedním klepnutím. Prázdná pole ukazují příklad, co napsat.
- Původ: Bob, prototyp v Artifacts.
- Stav: schváleno
- Schváleno: 2026-12-29, Bob.
- AC:
  - AC-028.1: Podmínky: odeslání bez e-mailu a pak jeho doplnění. Výsledek: chyba zmizí při psaní, bez dalšího odeslání. Ověření: průchod všech formulářů.
  - AC-028.2: Podmínky: zapnuté `prefers-reduced-motion`. Výsledek: aktivní pole má výrazný okraj bez pohybu. Ověření: ruční kontrola.
  - AC-028.3: Podmínky: návštěvník přijde z tlačítka „Zeptat se“ u služby. Výsledek: dotaz začíná názvem služby a jde přepsat. Ověření: průchod všech služeb.
  - AC-028.4: Podmínky: jméno nebo e-mail vyplněný v jednom formuláři. Výsledek: v ostatních je do zavření karty předvyplněný. Ověření: průchod formulářů.

## FR-029

- Název: Kreslená čára místo posuvníku.
- Popis: Vpravo se při posouvání kreslí čára, která ukazuje polohu na stránce a názvy sekcí a dá se za ni posouvat.
- Původ: Bob, prototyp v Artifacts.
- Stav: schváleno
- Schváleno: 2026-12-29, Bob.
- AC:
  - AC-029.1: Podmínky: posouvání kolečkem, klávesnicí, dotykem a tažením čáry. Výsledek: stránka se posune a čára odpovídá poloze. Ověření: ruční kontrola na počítači a telefonu.

## FR-030

- Název: Stránka pro každou službu z hero.
- Popis: Každá z 12 služeb vede na vlastní stránku s obsahem, cenou, projekty a předvyplněnou kalkulačkou.
- Původ: Bob, prototyp v Artifacts.
- Stav: schváleno
- Schváleno: 2026-12-29, Bob.
- AC:
  - AC-030.1: Podmínky: klepnutí na každou službu. Výsledek: 12 různých stránek, cena odpovídá ceníku a stejná cena se otevře v kalkulačce. Ověření: průchod odkazů.
  - AC-030.2: Podmínky: neznámá adresa služby. Výsledek: stránka 404. Ověření: průchod.

## FR-031

- Název: Zkoušky oddělené od ostrého webu.
- Popis: Náhledy, vývoj a automatické testy nezapisují do ostrých tabulek a neposílají e-maily nikomu jinému než Bobovi. Hlavní cesty webu ověřují automatické testy.
- Původ: Bob, T-003.
- Stav: platí
- Schváleno: 2026-12-27, Bob.
- AC:
  - AC-031.1: Podmínky: poptávka a dotaz odeslané z náhledu větve. Výsledek: řádky jsou jen ve schématu `test`, v ostrých tabulkách nic nepřibylo. Ověření: zkušební odeslání a kontrola obou schémat.
  - AC-031.2: Podmínky: poptávka z náhledu s cizí adresou. Výsledek: oba e-maily dojdou jen Bobovi s `[ZKOUŠKA]` a původní adresou v předmětu. Ověření: test odesílání a zkušební odeslání.
  - AC-031.3: Podmínky: build pro živý web. Výsledek: poptávka se uloží do ostrých tabulek a potvrzení dostane zákazník bez `[ZKOUŠKA]`. Ověření: test buildu s `CONTEXT=production` proti místnímu serveru a zkušební poptávka po spuštění.
  - AC-031.4: Podmínky: automatické testy na počítači s vyplněným `.env.local`. Výsledek: žádný požadavek neodejde na skutečnou Supabase ani Resend. Ověření: test odmítne jinou adresu než `127.0.0.1`, kontrola záznamu místního serveru.
  - AC-031.5: Podmínky: záměrně rozbitý výpočet ceny. Výsledek: `npm test` selže. Ověření: pokusná změna.
  - AC-031.6: Podmínky: volání každé databázové funkce ve schématu `test`. Výsledek: v `public` se nic nezmění. Ověření: porovnání počtu řádků před voláním a po něm.
  - AC-031.7: Podmínky: `npm run test:e2e`. Výsledek: projde kalkulace, dotaz, chybné pole, odmítnutý zápis, odmítnutý e-mail a dvojí kliknutí na 390 i 1440 px. Ověření: výpis testů na počítači.
  - AC-031.8: Podmínky: testy spuštěné proti webu, který není označený jako `test`. Výsledek: skončí chybou a nic neodešlou. Ověření: automatický test s napodobenou stránkou.

## FR-032

- Název: E-maily ve vzhledu nového webu.
- Popis: Kalkulace a dotaz přijdou zákazníkovi i Bobovi v novém vzhledu, zákazníkovi se vyká. Bob dostane k dotazu vlastní e-mail s tlačítkem na odpověď, ne kopii potvrzení. Lupa a vouchery použijí stejné díly ve svých úkolech.
- Původ: Bob, T-017.
- Stav: platí
- Schváleno: 2026-12-29, Bob.
- AC:
  - AC-032.1: Podmínky: nová, neuložená a opožděná kalkulace a dotaz. Výsledek: e-maily mají obsah podle `emails.md` a vzhled podle prototypu na 360, 390 a 640 px, nic nepřetéká do strany a texty zákazníkovi vykají. Ověření: snímky ve světlém i tmavém režimu.
  - AC-032.2: Podmínky: odeslaný dotaz. Výsledek: zákazník dostane potvrzení a Bob vlastní e-mail s adresou, jménem, tématem a zprávou, tlačítko otevře odpověď zákazníkovi. Ověření: test serverové akce a zkušební odeslání.
  - AC-032.3: Podmínky: vypnuté obrázky. Výsledek: nadpis, cena, text i tlačítka jsou čitelné. Ověření: snímek bez obrázků a zkušební e-mail v Gmailu.
  - AC-032.4: Podmínky: zkušební e-maily otevřené v Gmailu na počítači a v telefonu, v Seznamu a v Outlooku, světle i tmavě. Výsledek: e-mail je v doručené poště, prošel SPF, DKIM a DMARC, všechen text je čitelný a tlačítka fungují. Ověření: zkušební skript, Bob e-maily otevře a pošle snímky.
  - AC-032.5: Podmínky: nejdelší možný výběr v kalkulačce, zpráva s 2000 znaky, dlouhé slovo a HTML ve zprávě, adresa `a@b.cz?bcc=x%40y.cz`. Výsledek: e-mail má nejvýš 90 kB, nerozšíří se, HTML se vypíše jako text a tlačítko nepředvyplní skrytou kopii. Ověření: test vykreslení.
  - AC-032.6: Podmínky: dotaz, u kterého Resend odmítne adresu pro odpověď, a dotaz, u kterého e-mail Bobovi neodejde vůbec. Výsledek: v prvním případě Bob e-mail dostane, ve druhém návštěvník uvidí chybu s telefonem a e-mailem, text zůstane a potvrzení neodejde. Ověření: test serverové akce a průchod s místním serverem.
  - AC-032.7: Podmínky: dotaz s nárokem na akci a bez něj. Výsledek: rámeček akce a údaj pro Boba jsou jen u prvního. Ověření: test serverové akce.

## FR-033

- Název: Každá sekce homepage má vlastní animaci.
- Popis: Velké názvy služeb, čísla, Začínám / Rostu / Zrychluji, Lupa, Kolik to stojí, Kalkulačka, Vouchery, Otázky a Máte dotaz? se při prvním zobrazení přehrají každá svým způsobem. Ostatní sekce zůstávají, jak jsou.
- Původ: Bob, 2027-01-02.
- Stav: schváleno
- Schváleno: 2027-01-02, Bob.
- AC:
  - AC-033.1: Podmínky: plynulé rolování přes všech 9 sekcí, návrat nahoru, Zpět z jiné stránky. Výsledek: každá část se přehraje právě jednou a začne, až když je sama vidět. Po návratu se neopakuje. Ověření: e2e na 390 a 1440 px.
  - AC-033.2: Podmínky: animace části právě běží. Výsledek: do 1 s od spuštění je konečný text celý viditelný a první stisk na volbu, pole nebo tlačítko platí. První odpověď v Otázkách nahradí tři tečky nejpozději po 0,4 s. Ověření: e2e, stisk a puštění myši nebo prstu na souřadnicích během animace.
  - AC-033.3: Podmínky: zapnuté `prefers-reduced-motion`. Výsledek: všech 9 sekcí je rovnou hotových. Ověření: e2e.
  - AC-033.4: Podmínky: vypnutý JavaScript, nenačtený skript, chyba při přípravě nebo spuštění, skok na konec stránky a cesta zpátky nahoru, zastavení těsně před spuštěním. Výsledek: vše na obrazovce je nejpozději do 0,5 s čitelné a žádná cena není nula. Ověření: e2e.
  - AC-033.5: Podmínky: animace běží, stránka se otevře s kotvou `#kalkulacka`, nebo se na ni přejde z jiné stránky. Výsledek: výška sekcí se nemění, stránka neposkočí a kotva trefí své místo. Ověření: e2e.
  - AC-033.6: Podmínky: telefon. Výsledek: stejná animace s méně hýbajícími se kusy a schování adresního řádku ji neutne. Při projetí stránky se čtyřikrát zpomaleným procesorem nepřidá žádnou úlohu delší než 100 ms proti stavu před změnou a Lighthouse splní NFR-001. Ověření: e2e na 390 px se změnou výšky okna, záznam projetí před změnou a po ní, medián ze 3 měření Lighthouse.
  - AC-033.7: Podmínky: cena nebo číslo se dopočítává a návštěvník během toho změní volbu, přijde předvolba z adresy nebo sleva. Výsledek: příjezd se ukončí, běžný přepočet skončí přesně na ceně z ceníku a čtečka dostane jen konečnou. Ověření: e2e na počítači i v dolní liště na telefonu.

## NFR-001

- Název: Rychlost a kvalita na mobilu.
- Popis: Lighthouse na mobilu aspoň 90 ve všech čtyřech kategoriích. Medián ze 3 měření nasazeného náhledu na homepage, `/cenik` a jedné landing stránce.
- Původ: Bob.
- Stav: schváleno
- Schváleno: 2026-12-25, Bob.