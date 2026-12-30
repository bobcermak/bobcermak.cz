# Pohyb a scroll

Pokrývá plynulý scroll, animace sekcí, loader a chování při omezeném pohybu. Vzhled jednotlivých sekcí sem nepatří.

Stav: platí. Vazby: T-025.
Kód: `lib/motion/`, `components/layout/header/`, `components/layout/menu/`, `components/layout/frame/`, `components/layout/PageReady.tsx`, `components/animations/`, `components/layout/wrappers/`, `components/layout/hero/`, `components/layout/scene/`, `lib/lenis.ts`, `lib/stagePin.ts`, `lib/firstInteraction.ts`, `lib/visitedRoutes.ts`. Požadavky: FR-009, FR-013, FR-017, NFR-001 (zatím nesplněné).

## Jak funguje

- **Scroll:** `SmoothScroll` v layoutu spustí jednu Lenis pro celý web a napojí ji na ScrollTrigger. Při změně adresy běží dál, jen přepočítá výšku stránky. Prstem zůstává nativní posouvání, při omezeném pohybu se Lenis nespustí. Okna i menu ji zastaví přes `lockScroll()`.
- **Hlavička a patička** jsou v layoutu jednou a mezi stránkami se nevytváří znovu, takže logo ani menu neproblikne. Barvu hlavičky určuje `data-surface` plochy pod ní.
- **Sekce:** `RevealSection` animuje prvky s `data-reveal`, `data-scroll-out` a `data-drift`.
- **Dvojice sekcí:** `ScrollStage` drží O mně a Služby na místě a posouvá je scrollem, když je okno vysoké aspoň 600 px a obsah se vejde. Jinak, a u dvojice Kalkulačka a Kontakt vždy, běží v toku stránky.
- **Ztlumení:** v toku stránky první sekce při odjezdu zeslábne na 20 % a druhá z 20 % nabíhá. Týká se to i kalkulačky a kontaktního formuláře, což odporuje AC-009.2.
- **Pozadí a ukazatele:** linky za kalkulačkou a na stránkách se starým vzhledem barevné skvrny `SoftBackground`. Skvrny jsou nehybné přechody bez rozmazání a bez JavaScriptu, na stránky v novém vzhledu nepatří.
- **Úvod homepage** se animuje v CSS, aby nečekal na JavaScript.
- **Úvodní logo:** značka v hlavičce se při načtení webu nakreslí a jméno naskočí po písmenech. Při přechodu mezi stránkami se to neopakuje.
- **Start úvodních animací:** jsou v CSS a skript v hlavičce je podrží (`data-intro`), dokud se stránka nenačte a prohlížeč není volný, nejdéle 2 s. Bez toho by část proběhla během načítání a obraz by jen problikl. Bez JavaScriptu jdou hned. Spouští je `lib/motion/intro.ts`, za 0,45 s po nich žížala vyplivne odkazy hlavičky.
- **Stránka 404 a chyba:** plochu zalije limetková spirála, přes ni přejede bílý tah, nakreslí se číslice, spadnou písmena nadpisu a přijede text s tlačítky. Zalití kreslí `PaintFlood`.
- **Logo podruhé:** pod myší se značka přetře barvou, nakreslí znovu a poskočí. Na tmavé ploše i v menu je barva limetková a značka po dobu přetření černá, limetková na bílé se nepoužívá. Bez myši a do 900 px se to přehraje samo 2,6 s po načtení a po každém návratu na začátek stránky.
- **Číslice 404:** na myš nereagují, rozhodl Bob 2026-12-29. Nula se kutálí sama a vždy odjede celá za okraj obrazovky, na širším monitoru jede déle (prototyp ji nechal zmizet uprostřed).
- **Čím se hýbe:** úvodní animace jsou v CSS. Logo podruhé a kresby v patičce jsou Web Animations s hodnotami z prototypu, časové osy a scroll dělá GSAP (D-064).
- **Výkon:** animace musí být plynulé i bez grafické akcelerace. Za obsahem nesmí běžet velké rozmazané vrstvy (`filter: blur`), na 404 to hlídá test.

Náročné věci (animace `ScrollStage`, analytika) začínají až po první interakci, aby nebrzdily načtení. Při otevření s kotvou nebo na posunuté stránce začnou hned.

## Stavy

Navštívené adresy se pamatují do obnovení stránky. Při návratu se obsah ukáže hned a stránka jen krátce přijede.

## Chyby a výpadky

Při omezeném pohybu (`prefers-reduced-motion`) se obsah sekcí ukáže hned. Hlavička, menu, patička a scroll jsou bez pohybu, stránky se vymění hned a kreslený kurzor se nespustí. Lupa v hero stojí nad slevou. Pohyb ale zůstává u tečky u aktivity z GitHubu.

## Hero a lupa

- Text a kresby v hero mají jen lehkou animaci v CSS, barva je vždy pod textem a tlačítka jdou stisknout hned. Při návratu na homepage se úvod neopakuje.
- Lupa (`lib/motion/heroLens.ts`) se načte až po stránce. V klidu se pohupuje nad oknem tak, aby nezakryla text ani tlačítka, v nízkém okně se proto zmenší.
- Na počítači jde za myší a nahrazuje kurzor. Nad službou nebo tlačítkem uhne stranou, aby byl vidět hover.
- Na telefonu se přesune na místo klepnutí a jde táhnout do stran, svislý tah posouvá stránku.
- Pod sklem je samostatná čistá kopie s nákresem, ne zvětšený text stránky.
- Když hero zakryje další sekce, lupa stojí. Při otevřeném okně nebo menu se schová.
- Okno se slevou přijede a odjede jako cedulka na šňůře.

## Menu

Chování a vzhled popisuje FR-017 a [vzhled.md](vzhled.md#kurzor-logo-a-navigace).

- Odkazy jsou v `types/navigation.ts`: Projekty, Ceník, Lupa na web, Vouchery, O mně a Kontakt. Stránka, která ještě není hotová, je v `UNFINISHED_PAGES` a její odkaz není v menu ani v hlavičce vidět. Úkol, který stránku postaví, ji z toho seznamu smaže.
- Menu je `<dialog>` přes celou obrazovku s telefonem, e-mailem, sítěmi a „Spočítat cenu“. Zavře ho Escape, klepnutí mimo, odkaz i tlačítko Zpět v prohlížeči. Odkaz jde kliknout, i když se menu teprve otevírá. Po Zpět a Vpřed zůstane zavřené.
- Logo v menu se po otevření nakreslí a při zavření smaže. Velké odkazy po otevření naskočí po písmenech, telefon, e-mail, sítě a „Spočítat cenu“ vyplivne žížala z tlačítka. Při zavření všechno zase spolkne, od nejvzdálenějších odkazů (`lib/motion/menuItems.ts`).
- Odkazy v hlavičce stojí na celých pixelech (`lib/motion/wholePixels.ts`), jinak se tahy písmen rozmažou a text působí tenčí.
- Odkazy v hlavičce, které spolkla žížala, nejdou vybrat klávesou Tab, hamburger obsahuje všechny.
- „Spočítat cenu“ vede na `/#kalkulacka`. Panel s rychlou kalkulačkou dodá T-040. Blog přidá jeho vlastní návrh.
- Bez JavaScriptu se menu na telefonu neotevře, obsah stránky a patička fungují dál.

## Kurzor a čára místo posuvníku

Kreslí je `PageFrame` v layoutu, vzhled popisuje [vzhled.md](vzhled.md#kurzor-logo-a-navigace).

- **Místo posuvníku:** systémový posuvník skryje krátký skript ještě před prvním vykreslením, jinak by stránka poskočila. Bez JavaScriptu zůstane běžný a vrátí se i tehdy, když se čára do 10 s neobjeví. Klávesy, kolečko i dotyk fungují dál, čára je pro čtečku skrytá.
- **Čára:** myš i prst reagují jen na tužku na jejím konci, zbytek čáry ani prázdný okraj ne. Za tužku jde stránka posouvat levým tlačítkem nebo prstem a popisek ukáže název sekce. Popisek zůstává pod hlavičkou, aby se neschoval za její tlačítka. Barvu bere z ploch pod sebou. Na telefonu je vidět jen při posouvání a barvy čte v každém druhém snímku, aby nezdržovala.
- **Kurzor:** jen s myší a oknem od 901 px, bez omezeného pohybu. U pera, dotyku a bez skriptu zůstane systémový, v textových polích textový.
- **Co kurzor pozná:** `data-brush` na textu ukáže tužku, `data-cursor-hold` nechá závorky obejmout i velký prvek, `data-closes` ukáže křížek.

## Přechod mezi stránkami

1. Klepnutí na odkaz v rámci webu zachytí `lib/motion/pageTransition.ts`. Nová karta, stažení, soubor, jiný web, klepnutí s klávesou Ctrl nebo Shift a kotva na stejné stránce jdou beze změny.
2. Stránka se začne načítat hned, tahy mezitím zakryjí starou (0,8 s).
3. Adresa se změní, až když je zakryto. Nová stránka začne nahoře nebo u kotvy a tahy se smažou (0,75 s), až když je vykreslená.
4. Když nová stránka není do 4 s po zakrytí, prohlížeč ji otevře běžným načtením. Tahy odjedou hned, do načtení je vidět stará stránka. Když animace selže, odkaz funguje jako obyčejný. Tahy nikdy nezůstanou přes stránku.

- **Hlášení stránky:** nová stránka se bere jako vykreslená, až když se ohlásí její vlastní obsah. Každá stránka proto obsahuje `PageReady` (`LegalPage` a `StatusPage` ho mají v sobě), hlídá to `tests/unit/pageReady.test.ts`.
- Další klepnutí během zakrývání a čekání se ignoruje, kromě tlačítka Zpět. Klepnutí na jiný odkaz během mazání platí: tahy se vrátí a web pokračuje na novou stránku (Bob 2026-12-29).
- Zpět během zakrývání zruší čekající přechod a tahy se smažou.
- Zpět a vpřed v prohlížeči přechod nepřehrává a vrátí stránku na místo, kde byla.
- Po přechodu je fokus na začátku obsahu a čtečka oznámí název stránky.
- Při omezeném pohybu se stránka vymění hned.

## Okna

- Vyskakovací okna nového webu stojí na jednom základu `components/overlays/Dialog.tsx` nad prvkem `<dialog>`: otevření podle druhu (srolovaný plakát pro akci, papírová koule pro chybu), limetková linka kolem okna, zámek scrollu, Escape, klepnutí mimo a návrat fokusu.
- Zavírá se kopií okna, která odletí, zatímco skutečné okno je hned pryč. Plakát s akcí se sroluje a odletí nahoru, ostatní okna střídají pět způsobů (`lib/motion/popup.ts`). Další druhy otevření přidají úkoly, které je použijí.
- Okno s akcí se otevírá samo, proto čeká na odpověď o cookies a nevyskočí přes jiné okno, menu, pole s fokusem ani rozepsaný formulář. Zkusí to znovu po vteřině. Pozvánka k Lupě zatím není, v pořadí bude po akci.
- **Potvrzení odeslání** (`ConfirmSent.tsx`) se ukáže až po úspěchu ze serveru: obrazovku přemaluje černá, bílá a limetková, fokus jde na nadpis, „Zpět na web“ i Escape vrátí návštěvníka zpět.
- **Chyba odeslání** (`SendError.tsx`) nabídne nový pokus, telefon a e-mail. Po zavření zůstane hláška ve formuláři a vyplněná pole se nemažou. Stejně se chová ztracené spojení.
- Lišta cookies není okno: neblokuje stránku. Sušenka jde ukousnout, po „Ano“ ji lišta sní, po „Ne“ odletí.
- Při omezeném pohybu se vše jen ukáže a zmizí.
- Stará okna `Modal`, `FormSuccessModal` a `FormErrorModal` používá už jen stará kalkulačka a detail projektu, smaže je T-040.

## Společný základ nového webu (návrh)

Nahradí ještě `ScrollStage`, `SoftBackground` i `stagePin`. Podobu a časy animací určuje [vzhled.md](vzhled.md#pohyb).

- **Náročné věci:** lupa v hero, magnetická tlačítka a kresby mimo obrazovku začnou až po načtení. Animace mimo obrazovku a na skryté kartě stojí.

