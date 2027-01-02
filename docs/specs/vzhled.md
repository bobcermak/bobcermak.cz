# Vzhled

Pokrývá barvy, písma, rozměry, tlačítka, pole, okna a pohyb nového vzhledu. Nepatří sem obsah stránek, ceny, odesílání formulářů ani plynulý scroll současného webu (`motion.md`).

Stav: schváleno. Vazby: T-025.
Kód: tokeny v `app/globals.css`, tlačítka `components/buttons/StudioButton.tsx`, ikony `components/icons/`, hlavička, menu a patička `components/layout/`, homepage a kalkulačka `components/layout/home/`, panel s cenou `components/layout/menu/PricePanel.tsx`. Ostatní je zatím jen v prototypu. Požadavky: FR-009, FR-013, FR-017.

Vzorem je prototyp „Bob Čermák, homepage a identita“ v Artifacts (https://claude.ai/artifact/NVka9489uwN5SaBmn4tJvf), který Bob schválil 2026-12-26 a 2026-12-27 doplnil. Rozhodnutí jsou v D-010 až D-031. Tvary ilustrací, tahů štětcem a animací se přebírají z kódu prototypu, spec je popisem nenahrazuje.

## Barvy

Token je v `@theme` jako `--color-…` a v Tailwindu třída `bg-…` nebo `text-…`.

| Token | Hodnota | Použití |
|---|---|---|
| `lime` | `#c6ff1a` | plochy, čáry, zvýraznění |
| `ink` | `#0b0c0a` | text, tmavé pásy a tlačítka |
| `paper` | `#ffffff` | podklad |
| `fog` | `#eceee8` | světlá plocha |
| `mute` | `#555a4f` | tlumený text na světlé |
| na tmavé | `#c9cebf`, `#d6dacd`, `#a3a99a` | text a patička |
| tmavé plochy | `#1d201a`, `#24271f`, `#262923` | volby, ikony sítí, zavírací tlačítko |
| linka na tmavé | `#32362d` | oddělovače |
| chyba | `#b32508` text, `#c42a0b` okraj | pole a hlášky |

- Limetková nikdy není barva písma na bílé. Na limetkové je text černý.
- Animovaná čára a tlačítko při najetí nikdy nemají barvu svého podkladu.
- Jen světlé schéma (`color-scheme: light`). Stránka projektu má vlastní barvy a písmo (D-015).

## Písma a velikosti

- Nadpisy, ceny a jméno v logu: **Unbounded** 600, prostrkání `-.045em`, řádkování 1.
- Texty: **Onest** 400 až 800, základ 18 px, řádkování 1,5. Menší text než 14 px se nepoužívá.
- H1 v hero: `min(6.5vw, 15vh, 170px)`, na mobilu `min(10.4vw, 92px)`. H1 podstránky: `clamp(44px, 10vw, 170px)`.
- H2: `clamp(30px, 4.6vw, 72px)`. Perex: `clamp(20px, 1.8vw, 26px)`, nejvýš 30em.
- Zvýraznění nadpisu je limetkový pás za slovy, na tmavé se text v něm mění na černý.

## Rozměry

- Boční okraj `clamp(18px, 3.4vw, 52px)`. Mezery 10, 18, 26, 40 a 60 px, mezi částmi 80 až 190 px.
- Hlavní zlom je 900 px (`max-width: 900px` je mobil).
- **Rohy:** tři oblé, levý dolní ostrý. Tlačítka 20 px, pole 16 px, menší volby 15 až 18 px, okna 30 px, velké karty 44 až 64 px. Platí i pro zavírací tlačítka, kolečko se nepoužívá.
- Cíl dotyku aspoň 44 px.

## Tlačítka

Výška 58 px (v liště cookies 50 px), text Onest 700 17 px. Ikona je ve vlastním čtvercovém bloku vpravo, mezi bloky 4 px.

| Varianta | Klid | Najetí |
|---|---|---|
| `ink` | černé, bílý text | limetková výplň, černý text. Na limetkovém hero bílá |
| `lime` | limetkové, černý text | černá výplň, limetkový text. Na tmavé bílá |
| `line` | obrys 2 px | černá výplň, na tmavé bílá |

- Najetí: výplň vyjede zdola za 320 ms, ostrý roh se přesune doprava dole (400 ms) a ikona odletí šikmo a přiletí znovu (380 ms).
- Stisk myší: všechny rohy 20 px. Na počítači se tlačítko přitahuje ke kurzoru do 46 px od okraje.
- Čekání: blokované, v bloku ikony spinner. Úspěch: ikona fajfky a „Odesláno“. Zablokované tlačítko má text s důvodem.
- Tlačítko u projektu má stejný tvar a chování v barvách projektu.
- Fokus: obrys 3 px s odsazením 3 px a limetkový prstenec, na tmavé bílý obrys.

## Pole formuláře

- Text 18 až 19 px, výška aspoň 56 px, okraj 2 px černý, rohy 16 px.
- Fokus obtáhne pole limetkovou čárou (na limetkové ploše bílou) a pole u toho lehce pruží, bez animace zůstane prstenec. Chybné pole má čáru i okraj červené, na tmavé ploše korálové `#ff7a62`.
- Chyba je pod polem tučně, pole se zatřese (320 ms) a chyba mizí při psaní.
- Výběr barvy je vlastní, nikdy systémový.

## Grafika

Stav k 2026-12-29. "Prototyp" je https://claude.ai/artifact/NVka9489uwN5SaBmn4tJvf. Ukládání do Supabase řeší T-069 (D-019).

| Grafika | Stav | Rozměr (px) | Kde |
|---|---|---|---|
| Logo | hotové, je na webu | SVG, se jménem 1700 × 460 | `public/images/brand`: `znak-*.svg` a `logo-*.svg` v černé, bílé a limetkové (jen na tmavou) |
| Favicona a ikona pro telefon | hotové | SVG, ICO 16 až 48, PNG 96, 180, 192, 512 | `public/images/brand`, `public/favicon.ico` |
| Obrázek pro sdílení odkazu | návrh, web má starý (T-052) | 1200 × 630 | prototyp `identita/v-praxi` |
| Profilovka | hotová | 1080 × 1080 | prototyp `prispevky/instagram/avatar.png` |
| Příspěvky na Instagram | hotové, staré ceny opraví T-075 | 1080 × 1350 | prototyp `prispevky/instagram/prispevky` |
| Story, výběry, reels s obálkami | hotové | 1080 × 1920 | prototyp `prispevky/instagram` |
| LinkedIn banner a příspěvek | hotové | 1584 × 396, 1080 × 1350 | prototyp `prispevky/linkedin` |
| Podpis e-mailu | hotový | 1120 × 340 | `public/email/podpis-3.gif`, podpis do pošty prototyp `e-mail` |
| QR kód | hotový | SVG | prototyp `obrazky/qr.svg` |
| Makety a náhledy projektů | hotové, nové udělá T-070 | různé | `public/images/content`, prototyp `obrazky` |
| E-maily | kalkulace a dotaz hotové, ostatní návrh, popisuje [emails.md](emails.md) | hlavičky 1200 × 480 | prototyp `e-maily`, `obrazky/mail` |
| Vizitka, leták | návrh, tisková data chybí (T-068) | určí T-068 | prototyp `identita/v-praxi` |
| Voucher | hotový na obrazovce, QR kód má kulaté body a rohy ve tvaru tlačítek a nese kód voucheru, k tisku není potřeba | - | prototyp `identita/voucher` |
| Šablona nabídky a faktury, QR stojánek | není potřeba (D-051) | - | - |
| Ukázky prací k ceníku | chybí (T-047H) | - | - |

## Kalkulačka

Schválil Bob 2026-12-29 (T-015). Co jde vybrat a jak se počítá, popisuje [pricing.md](pricing.md#kroky-kalkulačky). Stavy jsou v prototypu ve složce Web, část Okna a stavy.

- **Hover:** volba, která jde vybrat, se přemaluje limetkovým štětcem, povyskočí a nakloní se. Vybraná na hover nereaguje a právě odškrtnutá počká, až kurzor odejde. U listů se zvednou i všechny před ním. Na telefonu se [dotykem](#odkazy-a-hover) nepřebarví, rozsvítí se až vybraná.
- **Podtržení:** textové akce mají stejnou rovnou čáru, která při hoveru vyskočí do bloku, jako [odkazy ve větě](#odkazy-a-hover). Vlnku z prototypu Bob 2027-01-01 zamítl.
- **Pohyb při změně:** vybraná volba plynule dosedne z polohy, ve které byla při hoveru, a vystříknou z ní čárky, z předchozí štětec barvu setře, co mizí, odjede, listy se zalijí po jednom, cena poskočí, nové řádky rozpisu přijedou zprava a nová okénka se rozbalí. Obsah nikdy neposkočí: co zůstává, dojede na nové místo a výška formuláře se plynule změní, i u chybových hlášek. S omezeným pohybem se jen změní stav.
- **Kroky:** 1. Základ, 2. Funkce, 3. Rozsah a péče (na telefonu „3. Rozsah“) a Odeslat. Ze druhého kroku jde rozsah přeskočit a poslat rovnou.
- **Funkce:** skupiny Funkce systému, Doplňky webu a Grafika. Grafika je u webu sbalená za tlačítkem s čárkovaným okrajem. Další jazyk má po vybrání počítadlo.
- **Stránky:** 12 nakreslených listů, vybrané se zalijí limetkovou a poslední se povytáhne. Pod nimi je čárou vyznačené, co je v ceně a kde začíná příplatek. Na telefonu se řada láme za sedmým listem.
- **Víc než 3 stránky u START:** cena se nezmění, pod listy se objeví nabídka přejít na BYZNYS s rozdílem ceny.
- **Termín a platba:** dvě volby vedle sebe, na telefonu pod sebou. START termín nenabízí (D-049). U volby „Měsíčně“ je napsané, že platí nejméně 24 měsíců, kolik to je za balíček celkem a že potom zbývá jen roční správa. **Péče:** tři řádky s cenou vpravo.
- **Nedostupná volba:** čárkovaný okraj, přeškrtnutý název, důvod a pod ní odkaz, který překážku odstraní, když to jde. Když kalkulačka sama přepne platbu, řekne to černý pruh s tlačítkem „Zpět“.
- **Cena:** na počítači vpravo a zůstává na očích, součet za první rok je v černém bloku. Na telefonu je to černý pruh u spodního okraje bez tlačítek, na konci formuláře se zastaví nad tlačítkem. Bez jednorázové ceny je velká měsíční.
- **Změněná cena:** stará je přeškrtnutá tahem, hláška řekne důvod a tlačítko nese novou cenu („Poslat za 29 900 Kč“, u jednorázové i měsíční částky najednou „Poslat s novou cenou“). Na telefonu je stará cena v textu hlášky.
- **Údaje k odeslání:** e-mail, nepovinná poznámka a souhlas s nakreslenou fajfkou, vedle něj odkaz na osobní údaje. Chybějící souhlas ohlásí stejná bublina jako špatný e-mail.
- **Odesílání:** formulář je zamčený a zesvětlený, po 3 s se objeví „Trvá to déle než obvykle“.
- **Chyba:** okno papírové koule s novým pokusem, po druhé chybě nabídne obnovit stránku. Po zavření zůstane nad tlačítkem hláška s telefonem a e-mailem.
- **Omezený pohyb:** kroky se vymění bez štětce, čísla a listy se změní bez animace.

## Odkazy a hover

- Na klikatelných textech a řádcích přejede limetkový tah štětcem, text se lehce natočí a zvětší. Volby v kalkulačce a konfigurátoru mají jen limetkovou výplň.
- Odkaz uvnitř věty a textová akce (Smazat, Co se ukládá) jsou tučné s rovnou čárou, na tmavé ploše limetkovou, na světlé černou. Při najetí čára vyskočí do bloku přes celé slovo, slovo se nakloní a zvětší, písmena po jednom udělají přemet a text se přebarví (na limetkovém bloku černý, na černém limetkový). Platí všude, kreslí to `MarkedText`. Vlnka se nepoužívá (Bob 2027-01-01).
- **Podtržení se hýbe taky:** nikdy neleží bez reakce, i když to prototyp má jinak (Bob 2026-12-29). Při omezeném pohybu se blok jen ukáže. Dotyk prstem barvu nemění, písmena jen poskočí.
- **Aktuální stránka** v hlavičce, menu i patičce drží čtyři rohové závorky jako u kurzoru, na světlé ploše černé, na tmavé limetkové. Při najetí se rozskočí a cvaknou zpět a pod slovem se nakreslí štětec. Vybral Bob 2026-12-29, kreslí je `NavLink`.
- Hover má jen to, co po kliknutí něco udělá. Obrázky, výčty a řádky bez odkazu na myš nereagují. Každá klikatelná karta má zřetelný hover. Návrat z hoveru má taky plynulý přechod.
- **Karta Web, Systém, AI, Aplikace** (pod velkými názvy služeb): najetí na název rovnou překreslí obrázek a černý blok k němu přejede a cestou se natáhne. Obrázek pod myší ožije podle obsahu: kurzor klikne na tlačítko, systémem projdou data, AI píše odpověď, telefon zazvoní. Po odjetí myši se pohyb dokončí. Na telefonu se přehraje jednou po každém nakreslení.
- **Dotyk:** klepnutí prstem prvek nepřebarví a prohlížeč přes něj neukáže svůj obdélník, vidět je až výsledek akce (Bob 2026-12-31). Řádky se rozsvítí, když procházejí středem obrazovky.

## Kurzor, logo a navigace

- **Kurzor** (jen myš): rohové závorky, které obejmou tlačítko, nad textovým odkazem tužka, nad tím, co klik zavře, křížek. Na tmavé ploše je tužka černá s limetkovým obrysem, aby byla na štětci vidět (Bob 2026-12-29). V hero lupa.
- **Logo:** symbol bc jedním tahem s „Studio“ pod jménem. V hlavičce černé bez podkladu, zůstává fixní a mění barvu podle podkladu. Po odscrollování zůstane jen značka. Ochranná zóna má šířku kruhu písmene b.
- **Favicona:** limetkový symbol bc s černým obrysem, bez podkladového bloku, SVG. Tvar je v prototypu ve složce Logo a favicona, varianta 4 (vybral Bob 2026-12-27).
- **Tlačítko menu:** vlnící se žížala s hrotem pastelky, 58 px (mobil 52 px), po kliknutí se zauzlí do křížku (D-030).
- **Menu na počítači** (od 1101 px): v hlavičce jsou vidět Projekty, Ceník, Lupa na web a Kontakt, aktuální stránku drží závorky. „Spočítat cenu“ se na úvodní stránce objeví až pod úvodní obrazovkou, do té doby stojí odkazy hned vedle hamburgeru a pak se plynule odsunou. Při rolování dolů je žížala jednu po druhé spolkne, při rolování nahoru je vyplivne. Mimo začátek stránky stojí na plném podkladu, černém nebo na tmavých plochách limetkovém. V užším okně a na telefonu je jen hamburger (D-043).
- **Menu a panel:** přes celou výšku bez posouvání. Z tlačítka se kruhem rozlijí vrstvy bílá, černá, limetková a černý panel, každá 1 s s odstupem 115 ms. Zavření 520 ms s odstupem 70 ms. Položky nemají animaci při načtení, hover štětcem ano.
- **Místo posuvníku:** čára s hrotem pastelky vpravo, chytit jde jen za pastelku, na telefonu je vidět jen při posouvání (D-027).

## Okna, lišty a potvrzení

- Každé vyskakovací okno má vlastní otevření: srolovaný plakát, papírová koule, papírová vlaštovka, zvonící telefon nebo cedulka na šňůře. Po otevření ho obtáhne limetková linka (1,1 s).
- Okna se slevou a s akcí odcházejí stejnou cestou, jakou přišla. Slevu znovu chytne šňůra, okno se zhoupne a vyjede nahoru. Plakát s akcí se sroluje a odletí nahoru.
- Zavření ostatních oken střídá pět animací: zmuchlaná koule, srolování, pád za roh, přetření štětcem a smyčka jedním tahem. Okno se nikdy nerozsekne.
- Co se rozbaluje, otevírá se plynule, nikdy skokem.
- **Cookies:** lišta vlevo dole se sušenkou, tlačítka „Ano“ limetkové a „Ne“ černé.
- **Chyby ve formuláři:** bublina hned pod polem, kterého se chyba týká, naskočí, spadne do ní vykřičník a slova se do ní sesypou. Pole má červený okraj. Po opravě slova odpadnou a zmizí u spodního okraje bubliny, na tlačítka nikdy nelezou. Bublina má od pole i od tlačítek volné místo. Bublina je černá, na tmavých plochách limetková. Při omezeném pohybu se jen ukáže.
- **Výsledek akce** (ověření kódu, zkušební nákup): stejná bublina jako chyba. Úspěch je limetkový s fajfkou, chyba na tmavé ploše se stejným místem je bílá s korálovým vykřičníkem. Opakovaná hláška naskočí znovu.
- **Hláška je vždy vidět:** když by skončila pod připnutým náhledem, hlavičkou nebo mimo obrazovku, stránka k ní i k jejímu poli plynule doroluje.
- **QR platba po objednání voucheru:** nakreslená fajfka se zmenší a na její místo spadne bílá karta s QR kódem. Vedle jsou účet, částka a variabilní symbol, částka a symbol jdou zkopírovat. QR kód jde uložit jako obrázek, na telefonu to řekne i text.
- **Texty tlačítka při odesílání** a slova v hlášce naskakují stejným pohybem.
- **Předvolba telefonu:** tlačítko s vlajkou vedle čísla otevře vytáčecí ciferník s 9 zeměmi a volbou „jiná“. Vybraná země se dotočí k zarážce. „Jiná“ přidá políčko, kam se předvolba napíše, a tlačítko pak místo vlajky ukáže zkratku země, třeba FR. Vložené číslo s předvolbou zemi vybere samo a počet číslic se hlídá podle země.
- **E-mail nebo telefon:** formulář „Máte dotaz?“ má na kontakt jedno pole. Po dvou číslicích nebo znaku + se před ním objeví předvolba, po písmenu zase zmizí. U telefonu se rozbalí otázka, kdy se hodí zavolat: odpoledne (15 až 17 h), večer (17 až 20 h) nebo kdykoliv.
- **Překlep v e-mailu:** pod každým e-mailovým polem se po krátké pauze v psaní objeví „Nemysleli jste jan@seznam.cz?“ a opraví se jedním klepnutím. Domény opravuje jen u známých poskytovatelů, i rozepsané („gmai“) a bez zavináče. U každé adresy opraví mezeru, dvojitý zavináč, čárku místo tečky a tečku na konci (Bob 2027-01-02). Odeslání nezdržuje.
- **Konec e-mailu:** hned po „@“ se pod polem nabídnou tři nejčastější domény (`MailDomains.tsx`), s dalším písmenem jen ty, které sedí. U firemní domény zmizí. Dokud jsou vidět, návrh na opravu se neukazuje (Bob 2027-01-02).
- **Začátky textu:** pod poznámkou v kalkulačce jsou tlačítka s předlohou jako u „Máte dotaz?“ (`Starters.tsx`), u kontroly webu a aplikace mají vlastní texty.
- **Rozepsaný dotaz:** zůstane v prohlížeči 7 dní, po odeslání zmizí. Vedle návodných tlačítek je „Uloženo“ nebo „Z minula“ a tlačítko „Smazat“, po kterém jde dotaz vrátit přes „Zpět“.
- **Toast:** černý dole uprostřed s limetkovým okrajem, zmizí po 2,6 s.
- **Pozvánka k Lupě:** vyjede zprava po 10 s, pravidla jsou v FR-027.
- **Dojezd po hoveru:** sušenka v liště cookies a lupa v pozvánce se po odjetí myši dohoupou asi za 1 s, nikdy neskočí zpět.
- **Potvrzení odeslání:** obrazovku přemaluje černá, bílá a limetková (1,15 s), nakreslí se bc a změní se na fajfku.

## Pohyb

- Společná křivka `cubic-bezier(.45, 0, .15, 1)`, pružné dosedy `cubic-bezier(.3, 1.6, .5, 1)`.
- Text a tlačítka jdou použít hned, animace je nezdržují.
- **Úvod:** logo se nakreslí za 1 s (mobil 0,7 s). Během kreslení vyskočí po písmenech „Bob Čermák“ a za ním se od značky přisune „Studio“. Každá stránka má v hero vlastní animaci, homepage jen lehkou. Barva nikdy nepřekryje text.
- **Scroll:** čáry, zvýraznění a tužka v postupu se kreslí podle rolování. Kresby u projektů a část „Jsem Bob“ se přehrají jednou a zůstanou, fotka Boba se dál naklání za myší.
- **Ceník:** v hero tiskárna po řádcích vytiskne účtenku se 4 cenami. Po 4 s nebo po kliknutí se účtenka utrhne a vytiskne se další. Položka se šipkou vede celým řádkem na projekt, kde je použitá. Ke správě vede černá karta s kresbami, na hover se zalije limetkovou a kresby se překreslí jedna po druhé.
- **Správa a péče:** stránka služby má seznam všeho, co je v roční správě, a vedle něj limetkový panel s velkou kresbou a vysvětlením. Na počítači ho přepíná myš a klávesnice, na mobilu posouvání. Pod ním jsou dva volitelné měsíční plány s odškrtávacím seznamem a co se platí zvlášť. Obsah odpovídá ceníku v Notionu, ceník na webu na ni odkazuje.
- **Projekty:** karty se skládají přes sebe a zastaví se pod hlavičkou (120 až 168 px od horního okraje podle výšky okna, na telefonu 104 až 140 px), takže logo a menu nikdy neleží na kartě. Karta vyplní zbytek výšky.
- **Balíček karet:** spodní karta se zmenší, nakloní, ztmavne a kousek vykukuje nad přední, na telefonu výrazněji než na počítači. Na telefonu se karta vyšší než displej zastaví až svým spodním okrajem.
- **Změna stránky:** limetkové tahy štětce zakryjí starou stránku (asi 0,8 s) a na nové se smažou (asi 0,75 s).
- **Posouvání:** Lenis s `lerp: .085`, prstem zůstává nativní.
- **Telefon:** všechno animované na počítači má na telefonu rovnocennou podobu, ne zjednodušenou nebo statickou (D-025).
- **Omezený pohyb:** vše je rovnou dokreslené, lupa stojí, kurzor je běžný, přechody a okna bez pohybu. Stav se mění dál.

## Ikony

Ikony jsou ruční inline SVG tahy s kulatými konci, bez knihovny. Tvary se přebírají z prototypu (ikony tlačítek jsou v `spolecne/fx.js`). Při přepisu do kódu se odstraní balíček `@phosphor-icons/react`, který používá současný web, aby se nemíchaly dva styly.

## Ilustrace

Jeden silný tah (14 bodů na plátně 240 × 240, kulaté konce) a pod ním volně položená barva. Jen limetková, bílá, černá a dvě šedé, bez stínů a přechodů. Jeden obrázek říká jednu věc, nejmenší velikost 64 px.