# Pohyb a scroll

Pokrývá plynulý scroll, animace sekcí, loader a chování při omezeném pohybu. Vzhled jednotlivých sekcí sem nepatří.

Stav: platí. Vazby: T-025, T-030, T-031, T-032, T-033.
Kód: `lib/motion/`, `components/layout/header/`, `components/layout/menu/`, `components/layout/frame/`, `components/layout/PageReady.tsx`, `components/animations/`, `components/layout/wrappers/`, `components/layout/hero/`, `components/layout/scene/`, `components/layout/home/`, `lib/lenis.ts`, `lib/firstInteraction.ts`, `lib/visitedRoutes.ts`. Požadavky: FR-009, FR-013, FR-017, FR-033, NFR-001 (zatím nesplněné).

## Jak funguje

- **Scroll:** `SmoothScroll` v layoutu spustí jednu Lenis pro celý web a napojí ji na ScrollTrigger. Při změně adresy běží dál, jen přepočítá výšku stránky. Prstem zůstává nativní posouvání, při omezeném pohybu se Lenis nespustí. Okna i menu ji zastaví přes `lockScroll()`.
- **Hlavička a patička** jsou v layoutu jednou a mezi stránkami se nevytváří znovu, takže logo ani menu neproblikne. Barvu hlavičky určuje `data-surface` plochy pod ní.
- **Sekce:** `RevealSection` animuje prvky s `data-reveal` na stránkách a v sekcích se starým vzhledem.
- **Pozadí a ukazatele:** linky za kalkulačkou a na stránkách se starým vzhledem barevné skvrny `SoftBackground`. Skvrny jsou nehybné přechody bez rozmazání a bez JavaScriptu, na stránky v novém vzhledu nepatří.
- **Úvod homepage** se animuje v CSS, aby nečekal na JavaScript.
- **Úvodní logo:** značka v hlavičce se při načtení webu nakreslí a jméno naskočí po písmenech. Při přechodu mezi stránkami se to neopakuje.
- **Start úvodních animací:** jsou v CSS a skript v hlavičce je podrží (`data-intro`), dokud se stránka nenačte a prohlížeč není volný, nejdéle 2 s. Bez toho by část proběhla během načítání a obraz by jen problikl. Bez JavaScriptu jdou hned. Spouští je `lib/motion/intro.ts`, tlačítko menu při nich naskočí a za 1 s žížala vyplivne odkazy hlavičky, napoprvé pomaleji. Tužka místo posuvníku sjede shora a čáru za sebou nakreslí (na dotyku ne, tam je vidět jen při posouvání) (Bob 2027-01-02).
- **Stránka 404 a chyba:** plochu zalije limetková spirála, přes ni přejede bílý tah, nakreslí se číslice, spadnou písmena nadpisu a přijede text s tlačítky. Zalití kreslí `PaintFlood`.
- **Logo mění barvu:** na hraně tmavé plochy se značka novou barvou obtáhne přes starou (`lib/motion/logoTint.ts`), jméno barvu plynule přelije.
- **Logo podruhé:** pod myší se značka přetře barvou, nakreslí znovu a poskočí. Na tmavé ploše i v menu je barva limetková a značka po dobu přetření černá, limetková na bílé se nepoužívá. Podklad zmenšené značky se po dobu přetření schová a na tmavé ploše značka zesvětlá ještě před výskokem, černá na černé by zmizela. Bez myši a do 900 px se to přehraje samo 2,6 s po načtení a po každém návratu na začátek stránky.
- **Číslice 404:** na myš nereagují, rozhodl Bob 2026-12-29. Nula se kutálí sama a vždy odjede celá za okraj obrazovky, na širším monitoru jede déle (prototyp ji nechal zmizet uprostřed).
- **Čím se hýbe:** úvodní animace jsou v CSS. Logo podruhé a kresby v patičce jsou Web Animations s hodnotami z prototypu, časové osy a scroll dělá GSAP (D-064). GSAP zaokrouhluje pixely na celá čísla, takže by čára s délkou 1 jen naskočila. Proto má v `lib/motion/setup.ts` `strokeDashoffset` bez jednotky.
- **Výkon:** animace musí být plynulé i bez grafické akcelerace. Za obsahem nesmí běžet velké rozmazané vrstvy (`filter: blur`), na 404 to hlídá test.

Analytika začíná až po první interakci, aby nebrzdila načtení.

## Stavy

Navštívené adresy se pamatují do obnovení stránky. Při návratu se obsah ukáže hned a stránka jen krátce přijede.

## Chyby a výpadky

Při omezeném pohybu (`prefers-reduced-motion`) se obsah sekcí ukáže hned. Hlavička, menu, patička a scroll jsou bez pohybu, stránky se vymění hned a kreslený kurzor se nespustí. Lupa v hero stojí nad slevou. Pohyb ale zůstává u tečky u aktivity z GitHubu.

## Hero a lupa

- V hero přijede všechno (Bob 2026-12-30): nadpis po písmenech, úvodní věta po slovech, tlačítka naskočí, okno a lupa na samolepce se nakreslí, čára nad službami se natáhne a služby se nakreslí i s popiskem. Animace jsou v CSS, barva je vždy pod textem a tlačítka jdou stisknout hned. Při návratu na homepage se úvod neopakuje.
- Služby pod okrajem obrazovky počkají a nakreslí se, až k nim návštěvník doscrolluje (`holdUnseen` v `lib/motion/heroStage.ts`).
- Lupa (`lib/motion/heroLens.ts`) se načte až po stránce. V klidu se pohupuje nad oknem tak, aby nezakryla text ani tlačítka, v nízkém okně se proto zmenší.
- Na počítači jde za myší a nahrazuje kurzor. Nad službou nebo tlačítkem uhne stranou, aby byl vidět hover.
- Na telefonu se přesune na místo klepnutí a jde táhnout do stran, svislý tah posouvá stránku.
- Pod sklem je samostatná čistá kopie s nákresem, ne zvětšený text stránky.
- Když hero zakryje další sekce, lupa stojí. Při otevřeném okně nebo menu se schová.
- Okno se slevou přijede a odjede jako cedulka na šňůře.

## Sekce homepage

Scény spouštěné scrollem jsou v `lib/motion/scenes.ts`, na telefonu běží stejné jako na počítači.

- **Přínosy:** tři obří řádky jedou při scrollu do strany, každý jinou rychlostí, a za nimi se kreslí vlna. Při omezeném pohybu stojí pod sebou.
- **Jak to půjde:** tužka kreslí vlnu a rozsvítí krok, kterým projde. Na telefonu vede vlna shora dolů.
- **Projekty:** obrázek se namaluje pod myší (`lib/motion/projectPreview.ts`). Obrázek otevřený klávesnicí jde při scrollu se svým řádkem a zmizí, když řádek odjede. Na telefonu se každý namaluje jednou.
- **Případová studie:** maketa se narovná a vyjede, až je z ní vidět aspoň polovina.
- **Kalkulačka:** výměna kroku přejede štětcem, co zůstává, dojede na nové místo a cena poskočí (`lib/motion/calculator.ts`).
- **Zvýrazněné slovo v nadpisu** (projekty, případová studie, otázky) se vybarví podle scrollu.
- **Potvrzení „Mám to.“:** po dokreslení se fajfka vymění za dvě rovné čáry. Lomenou čáru vyhlazuje Chrome hrubě a její hrany vypadají rozmazaně. Po 10 s se návštěvník sám vrátí na web na stejné místo, odpočet je pod tlačítkem, „Zůstat tady“ ho vypne a ve skryté kartě stojí (`ReturnCountdown`, Bob 2027-01-01).
- **Máte dotaz?:** pole po kliknutí obtáhne čára a lehce zapruží, předvolba se k číslu vkutálí a při změně země se vlajka otočí, ikony volby hovoru se nakreslí. Ciferník, návrh opravy e-mailu i chyba mají i odchod: React prvek odebere a `lib/motion/leave.ts` ho na tu chvíli vrátí, skrytý pro čtečku. Odkazy ve větě a textové akce na celém webu kreslí `MarkedText` (odkaz `DrawnLink`): čára se při prvním zobrazení natáhne zleva, při najetí vyskočí do bloku a písmena udělají přemet (`lib/motion/jumble.ts`). Čára mění jen ořez a měřítko, změna výšky by v každém snímku přepočítávala stránku a cukala. Rozběhnutá vlna písmen se nikdy neutne. Text, který se mění na místě (Kopírovat, Uloženo, Smazat, popisky tlačítek), vymění `SwapText`: starý vyjede nahoru, nový vjede zespodu a šířka se plynule dorovná.
- **Jsem Bob:** nakreslí se jednou, jakmile fotka vyjede nad spodních 12 % obrazovky. Fotka se načte už jeden a půl obrazovky předem, nadpis a texty se ukážou hned na začátku, aby čtení nečekalo na kresbu. Podpis má v kódu skutečný poměr stran souboru, jinak by sekce po jeho načtení uprostřed animace poskočila. Čára od nápisu Liberec se pod fotkou stočí doprava, obloukem klesá a v 62 % šířky zajede za další sekci (`layWideLine`). Na telefonu vyjede mezerou mezi fotkou a nadpisem ven, vrátí se vedle podpisu a zajede za další sekci na stejném místě (`layPhoneLine`). Kreslí se podle scrollu, celá je ve chvíli, kdy je vidět spodní okraj sekce, a zpátky už nemizí (`drawLine`). Fotka se pak naklání za myší, na telefonu se při scrollu lehce posouvá (`movePhoto` v `lib/motion/aboutScene.ts`).
- **Patička:** nakreslí se logo a vlna, sítě přijedou zprava, řádky textu vyjedou zdola a tlačítko Nahoru naskočí (`lib/motion/footerScene.ts`). Každá část jednou, až je její řádek vidět.
- **Rozbalování** otázek a cen je vždy plynulé. Otázku zavře i klepnutí na její odpověď, označení textu myší ne. Když se změní výška stránky, scény se přeměří.
- **Otevření s kotvou:** `lib/motion/holdAnchor.ts` drží cíl na místě první 3 s, dokud se návštěvník nepohne.
- **Cena u Začínám / Rostu / Zrychluji** odpočítá od předchozí a text pod ní vyjede po slovech (`RisingText`), čtečka dostane rovnou konečnou.

## Menu

Chování a vzhled popisuje FR-017 a [vzhled.md](vzhled.md#kurzor-logo-a-navigace).

- Odkazy jsou v `types/navigation.ts`: Projekty, Ceník, Lupa na web, Vouchery, O mně a Kontakt. Stránka, která ještě není hotová, je v `UNFINISHED_PAGES` a její odkaz není v menu ani v hlavičce vidět. Úkol, který stránku postaví, ji z toho seznamu smaže.
- Menu je `<dialog>` přes celou obrazovku s telefonem, e-mailem, sítěmi a „Spočítat cenu“. Zavře ho Escape, klepnutí mimo, odkaz i tlačítko Zpět v prohlížeči. Odkaz jde kliknout, i když se menu teprve otevírá. Po Zpět a Vpřed zůstane zavřené.
- Logo v menu se po otevření nakreslí a při zavření smaže. Velké odkazy po otevření naskočí po písmenech, telefon, e-mail, sítě a „Spočítat cenu“ vyplivne žížala z tlačítka. Při zavření všechno zase spolkne, od nejvzdálenějších odkazů (`lib/motion/menuItems.ts`).
- Zauzlení je vždy limetkové na tmavém tlačítku, i když na něm stojí myš. Teprve hotový křížek se pod myší přebarví (`lib/motion/knotColors.ts`).
- Symbol bc se všude kreslí a maže přes `lib/motion/markStroke.ts` (úvod hlavičky má stejný průběh v `@keyframes mark`). Přeskočí cestu, kterou čára jede po sobě zpátky, jinak by se kresba u nohy „b“ zastavila.
- Odkazy v hlavičce stojí na celých pixelech (`lib/motion/wholePixels.ts`), jinak se tahy písmen rozmažou a text působí tenčí.
- Odkazy v hlavičce, které spolkla žížala, nejdou vybrat klávesou Tab, hamburger obsahuje všechny.
- „Spočítat cenu“ vede na `/#kalkulacka`. Tlačítko v hlavičce a v menu otevře panel s rychlou kalkulačkou (`PricePanel.tsx`): vyroste z tlačítka ve třech vrstvách a zase se do něj vrátí (`lib/motion/rings.ts`). Z menu na něj plynule přejde. Blog přidá jeho vlastní návrh.
- Bez JavaScriptu se menu na telefonu neotevře, obsah stránky a patička fungují dál.

## Kurzor a čára místo posuvníku

Kreslí je `PageFrame` v layoutu, vzhled popisuje [vzhled.md](vzhled.md#kurzor-logo-a-navigace).

- **Místo posuvníku:** systémový posuvník skryje krátký skript ještě před prvním vykreslením, jinak by stránka poskočila. Bez JavaScriptu zůstane běžný a vrátí se i tehdy, když se čára do 10 s neobjeví. Klávesy, kolečko i dotyk fungují dál, čára je pro čtečku skrytá.
- **Čára:** myš i prst reagují jen na tužku na jejím konci, zbytek čáry ani prázdný okraj ne. Za tužku jde stránka posouvat levým tlačítkem nebo prstem a popisek ukáže název sekce. Popisek zůstává pod hlavičkou, aby se neschoval za její tlačítka. Barvu bere z ploch pod sebou. Na telefonu je vidět jen při posouvání a barvy čte v každém druhém snímku, aby nezdržovala.
- **Kurzor:** jen s myší a oknem od 901 px, bez omezeného pohybu. U pera, dotyku a bez skriptu zůstane systémový, v textových polích textový.
- **Co kurzor pozná:** `data-brush` na textu ukáže tužku, `data-cursor-hold` nechá závorky obejmout i velký prvek, `data-closes` ukáže křížek. Křížek je i na otevřené otázce a její odpovědi. Nad oblohou v okně hovoru (`data-sky`) se barva kurzoru hlídá průběžně, protože se mění i pod stojící myší. Nad okno se kurzor vrátí, i když se otevřelo, zatímco byl schovaný.

## Přechod mezi stránkami

1. Klepnutí na odkaz v rámci webu zachytí `lib/motion/pageTransition.ts`. Nová karta, stažení, soubor, jiný web, klepnutí s klávesou Ctrl nebo Shift a kotva na stejné stránce jdou beze změny.
2. Stránka se začne načítat hned, tahy mezitím zakryjí starou (0,8 s).
3. Adresa se změní, až když je zakryto. Nová stránka začne nahoře nebo u kotvy a tahy se smažou (0,75 s), až když je vykreslená.
4. Když stránka není hotová ani 0,4 s po zakrytí, začne po limetkové ploše lítat tlustá černá čára (`lib/motion/waitingLine.ts`): udělá smyčky přes celou obrazovku, složí se do obřího „bc“, to poskočí a rozmotá se do další čmáranice, pokaždé jiné. Běží, dokud se čeká, a zmizí do 0,22 s souběžně s tahy, odkrytí nezdrží. Rychlé načtení ji neukáže (Bob 2027-01-02).
5. Když nová stránka není do 4 s po zakrytí, prohlížeč ji otevře běžným načtením. Čmáranice přitom běží dál, stará stránka se neukáže (Bob 2027-01-02). Když se do dalších 8 s neotevře nic, tahy odjedou a stará stránka zase funguje. Když animace selže, odkaz funguje jako obyčejný. Tahy nikdy nezůstanou přes stránku.

- **Hlášení stránky:** nová stránka se bere jako vykreslená, až když se ohlásí její vlastní obsah. Každá stránka proto obsahuje `PageReady` (`LegalPage` a `StatusPage` ho mají v sobě), hlídá to `tests/unit/pageReady.test.ts`.
- Další klepnutí během zakrývání a čekání se ignoruje, kromě tlačítka Zpět. Klepnutí na jiný odkaz během mazání platí: tahy se vrátí a web pokračuje na novou stránku (Bob 2026-12-29).
- Zpět během zakrývání zruší čekající přechod a tahy se smažou.
- Zpět a vpřed v prohlížeči přechod nepřehrává a vrátí stránku na místo, kde byla.
- Po přechodu je fokus na začátku obsahu a čtečka oznámí název stránky.
- Při omezeném pohybu se stránka vymění hned.

## Okna

- Vyskakovací okna nového webu stojí na jednom základu `components/overlays/Dialog.tsx` nad prvkem `<dialog>`: otevření podle druhu (srolovaný plakát pro akci, papírová koule pro chybu, zvonící telefon pro hovor), limetková linka kolem okna, zámek scrollu, Escape, klepnutí mimo a návrat fokusu. Okno se zavře i tehdy, když z něj odkaz nebo tlačítko Zpět vede na jinou stránku webu. Telefon a e-mail ho nechají otevřené.
- Zavírá se kopií okna, která odletí, zatímco skutečné okno je hned pryč. Plakát s akcí se sroluje a odletí nahoru, ostatní okna střídají pět způsobů (`lib/motion/popup.ts`). Další druhy otevření přidají úkoly, které je použijí.
- Okno s akcí se otevírá samo, proto čeká na odpověď o cookies a nevyskočí přes jiné okno, menu, pole s fokusem ani rozepsaný formulář. Zkusí to znovu po vteřině. Pozvánka k Lupě zatím není, v pořadí bude po akci.
- **Potvrzení odeslání** (`ConfirmSent.tsx`) se ukáže až po úspěchu ze serveru: obrazovku přemaluje černá, bílá a limetková, fokus jde na nadpis, „Zpět na web“ i Escape vrátí návštěvníka zpět.
- **Okno hovoru:** na obloze se táhne slunce, pod ním se na kroucené šňůře houpe sluchátko, které občas zazvoní, po 17:36 přijde noc. Při omezeném pohybu obloha stojí a mění se jen hodina.
- **Chyba odeslání** (`SendError.tsx`) nabídne nový pokus, telefon a e-mail. Po zavření zůstane hláška ve formuláři a vyplněná pole se nemažou. Stejně se chová ztracené spojení.
- Lišta cookies není okno: neblokuje stránku. Sušenka jde ukousnout, po „Ano“ ji lišta sní, po „Ne“ odletí.
- Při omezeném pohybu se vše jen ukáže a zmizí.
- Staré okno `Modal` používá už jen detail projektu, smaže ho T-038.

## Animace sekcí homepage (návrh)

Devět sekcí dostane vlastní příjezd (FR-033, D-068). Ostatní sekce, texty a rozložení se nemění.

### Základ, služby, čísla a fáze podniku (návrh)

Pravidla platí pro všech devět sekcí.

- **Část:** každá sekce má vyjmenované části (tabulka níže), každá se spouští a měří zvlášť. Jedna část trvá nejvýš 1 s i se zpožděním svých kusů.
- **Start:** část se spustí, když je na obrazovce čtvrtina jejího nehybného obalu, u obalu vyššího než obrazovka čtvrtina výšky obrazovky. Nikdy se nespouští podle celé sekce, jinak by doběhla mimo obraz.
- **Příprava:** obsah je v HTML viditelný a hotový. Skript část přesune do výchozí polohy, jen když je celá pod obrazovkou. Co je vidět dřív, zůstane hotové.
- **Nic nezůstane skryté:** připravená část, která je z kousku vidět 300 ms a nespustila se, se ukáže hotová. Část, která skončí nad obrazovkou, se dokončí hned. Chyba při přípravě i běhu vrátí všechny části do hotového stavu.
- **Jednou:** do obnovení stránky. Po Zpět a při návratu z jiné stránky webu je homepage rovnou hotová. Plynulý posun na kotvu projeté části dokončí bez přehrání.
- **Po přechodu mezi stránkami** se připravuje, až když nová stránka stojí na svém místě a tahy odjely. `pageTransition.ts` na to vydá signál, při prvním načtení platí konec úvodu.
- **Klepnutí:** klikací plocha (`label`, `a`, `summary`, tlačítko) stojí a hýbe se jen obal uvnitř. Animaci ukončí až `click`, `change` nebo fokus, ne stisk, aby se klepnutí neztratilo.
- **Cizí prvky:** příjezd má vlastní vnitřní obal a nesahá na prvky, které už hýbe jiný skript (naklonění voucheru, magnet, kroky kalkulačky, rozbalování, obrázek řádku). Před změnou volby nebo rozbalením se dokončí dřív, než si tyto skripty změří polohu.
- **Cena** má jednoho zapisovače: příjezd běží uvnitř `PriceNumber` a `PlanPicker` se stejným zastavením jako běžný přepočet. Nula se zapíše až při spuštění, nikdy při přípravě.
- **Čtečka:** text rozdělený na písmena je pro ni skrytý už ze serveru a vedle je celý. U čísel a cen dostane jen konečnou hodnotu.
- **Dokončí ji** skrytá karta, tisk a změna šířky okna. Změna výšky ne, tu dělá adresní řádek a klávesnice telefonu. Při omezeném pohybu se nic nepřipravuje ani nespouští.
- **Výkon:** hýbe se jen `transform`, `opacity`, `clip-path`, maska QR kódu a kreslená čára, výška stránky se nemění.

| Sekce | Části | Animace | Na telefonu |
|---|---|---|---|
| Weby, Systémy, AI, Aplikace | každý řádek | tužka natáhne linku zleva doprava, slovo se zpod ní s pružením vytlačí nahoru; nahradí dnešní posun názvů podle scrollu | stejně |
| Čísla | každé číslo | číslice se natočí od nuly jako počítadlo, „+“ a „h“ nakonec naskočí s otočkou | stejně |
| Začínám / Rostu / Zrychluji | tři názvy, pak text s cenou | „Začínám“ se píše po písmenech, „Rostu“ vyroste z malého, „Zrychluji“ přisviští zprava a zabrzdí; cena vybrané volby se dopočítá od nuly | stejně |

### Lupa, ceny a kalkulačka (návrh)

| Sekce | Části | Animace | Na telefonu |
|---|---|---|---|
| Lupa | nadpis, pak pole na adresu | nakreslená lupa přejede přes nadpis, písmena pod ní se zvětší, „lupou“ se za ní vybarví bíle; tužka obtáhne pole | zvětší se celé slovo |
| Kolik to stojí | každý řádek s cenou | řádky se rozloží jako poskládaná účtenka, sklad po skladu shora dolů | bez prostorového naklonění, řádky jen sjedou ze skladu |
| Kalkulačka | volby prvního kroku, pak cena | volby spadnou jako kostky a odskočí, cena se roztočí od nuly; rozdělaná kalkulačka, předvolba z adresy nebo jiný krok jsou rovnou hotové | bez otáčení, počítá cena v dolní liště |

### Vouchery, otázky a dotaz (návrh)

| Sekce | Části | Animace | Na telefonu |
|---|---|---|---|
| Vouchery | voucher | vyjede trhaně z tiskárny, proděraví se perforace a QR kód odkryje maska po 36 čtvercích | 9 čtverců |
| Otázky | každá otázka, první odpověď | otázky naskáčou jako zprávy z levého dolního rohu; místo první odpovědi poskakují tři tečky, nejpozději po 0,4 s je nahradí odpověď, místo pro ni je od začátku volné | stejně |
| Máte dotaz? | formulář, pak kontakty | jeden limetkový tah přejede po okrajích polí shora dolů a zmizí, okraje polí jsou vidět pořád; telefon, e-mail a hovor naskočí | stejně |

## Společný základ nového webu (návrh)

Nahradí ještě `SoftBackground`. Podobu a časy animací určuje [vzhled.md](vzhled.md#pohyb).

- **Náročné věci:** lupa v hero, magnetická tlačítka a kresby mimo obrazovku začnou až po načtení. Animace mimo obrazovku a na skryté kartě stojí.

