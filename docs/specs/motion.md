# Pohyb a scroll

Pokrývá plynulý scroll, animace sekcí, loader a chování při omezeném pohybu. Vzhled jednotlivých sekcí sem nepatří.

Stav: platí. Vazby: T-025.
Kód: `components/animations/`, `components/layout/wrappers/`, `components/three/`, `lib/lenis.ts`, `lib/stagePin.ts`, `lib/firstInteraction.ts`, `lib/visitedRoutes.ts`. Požadavky: FR-009, FR-013, FR-017, NFR-001 (zatím nesplněné).

## Jak funguje

- **Scroll:** `PageWrapper` při každé změně adresy vytvoří Lenis, napojí ho na GSAP ScrollTrigger a obslouží odkazy v rámci stránky. Okna `Modal` scroll zastaví přes `lockScroll()`, mobilní menu ne.
- **Sekce:** `RevealSection` animuje prvky s `data-reveal`, `data-scroll-out` a `data-drift`.
- **Dvojice sekcí:** `ScrollStage` drží O mně a Služby na místě a posouvá je scrollem, když je okno vysoké aspoň 600 px a obsah se vejde. Jinak, a u dvojice Kalkulačka a Kontakt vždy, běží v toku stránky.
- **Ztlumení:** v toku stránky první sekce při odjezdu zeslábne na 20 % a druhá z 20 % nabíhá. Týká se to i kalkulačky a kontaktního formuláře, což odporuje AC-009.2.
- **Pozadí a ukazatele:** `ReactiveBg`, `ScrollProgress` a linky za kalkulačkou.
- **Úvod homepage** se animuje v CSS, aby nečekal na JavaScript.
- **Loader:** `app/loading.tsx` ukazuje `LogoLoader` jen při čekání na stránku.

Náročné věci (3D visačka, animace `ScrollStage`, analytika) začínají až po první interakci, aby nebrzdily načtení. Při otevření s kotvou nebo na posunuté stránce začnou hned.

## Stavy

Navštívené adresy se pamatují do obnovení stránky. Při návratu se obsah ukáže hned a stránka jen krátce přijede.

## Chyby a výpadky

Při omezeném pohybu (`prefers-reduced-motion`) se obsah sekcí ukáže hned. Pohyb ale zůstává u scrollu (Lenis ho vyhlazuje dál), 3D visačky a tečky u aktivity z GitHubu.

## Společný základ nového webu (návrh)

Nahradí dnešní `PageWrapper`, `ScrollStage`, `ReactiveBg`, `ScrollProgress`, `LogoLoader` i `stagePin`. Podobu a časy animací určuje [vzhled.md](vzhled.md#pohyb).

V layoutu jsou jednou pro celý web: hlavička s menu, patička, scroll, kurzor, čára místo posuvníku, přechod mezi stránkami, místo pro okna a potvrzení odeslání. Mezi stránkami se nevytváří znovu, takže logo ani menu při přechodu neproblikne.

- **Scroll:** jedna Lenis pro celý web, napojená na ScrollTrigger. Prstem zůstává nativní posouvání. Při omezeném pohybu se Lenis vůbec nespustí. Otevřené okno nebo menu ji zastaví přes `lockScroll()`, i menu, které to dnes nedělá.
- **Náročné věci:** lupa v hero, magnetická tlačítka a kresby mimo obrazovku začnou až po načtení. Animace mimo obrazovku a na skryté kartě stojí.

### Kurzor, čára a úvodní logo (návrh)

- **Místo posuvníku:** systémový posuvník se skryje, až když kreslená čára běží. Bez JavaScriptu tak zůstane běžný. Klávesy, kolečko i dotyk fungují dál, čára je pro čtečku skrytá.
- **Kurzor:** jen u myši. Když skript neběží, zůstane systémový.
- **Úvodní logo:** nakreslí se v CSS přes připravený obsah a nečeká na JavaScript. Ukáže se jen při prvním načtení v kartě.

### Přechod mezi stránkami (návrh)

1. Klepnutí na odkaz v rámci webu zachytí jedno místo v layoutu. Nová karta, stažení, jiný web, klepnutí s klávesou Ctrl nebo Shift a kotva na stejné stránce jdou beze změny.
2. Stránka se začne načítat hned, tahy mezitím zakryjí starou (0,8 s).
3. Adresa se změní, až když je zakryto. Nová stránka začne nahoře nebo u kotvy a tahy se smažou (0,75 s), až když je vykreslená.
4. Když nová stránka není do 4 s po zakrytí, prohlížeč ji otevře běžným načtením. Když animace selže, odkaz funguje jako obyčejný. Tahy nikdy nezůstanou přes stránku.

- Další klepnutí během přechodu se ignoruje, kromě tlačítka Zpět.
- Nová stránka se bere jako vykreslená, až když se ohlásí její vlastní obsah. `app/loading.tsx` a `LogoLoader` proto končí, čekání zakrývají tahy.
- Zpět během zakrývání zruší čekající přechod a tahy se smažou.
- Zpět a vpřed v prohlížeči přechod nepřehrává a vrátí stránku na místo, kde byla.
- Po přechodu je fokus na začátku obsahu a čtečka oznámí název stránky.
- Při omezeném pohybu se stránka vymění hned.

### Menu (návrh)

Chování a vzhled popisuje FR-017 a [vzhled.md](vzhled.md#kurzor-logo-a-navigace). Menu obsahuje Projekty, Ceník, Lupa na web, Vouchery, O mně a Kontakt, telefon, e-mail, sítě a „Spočítat cenu“, stejně jako prototyp. Blog přidá jeho vlastní návrh. Odkazy v hlavičce, které spolkla žížala, nejdou vybrat klávesou Tab, hamburger obsahuje všechny. Panel s rychlou kalkulačkou otevírá stejný základ, jeho obsah dodá T-040, do té doby „Spočítat cenu“ vede na `/#kalkulacka`.

### Okna (návrh)

- Jeden základ `Dialog` nad prvkem `<dialog>`: otevření podle druhu, pět zavíracích animací, zámek scrollu, Escape, klepnutí mimo a návrat fokusu. Nahradí `Modal`, `FormErrorModal` a `FormSuccessModal`, které používá ještě stará kalkulačka a smaže je s ní T-040.
- Okna, která se otevřou sama (akce, pozvánka k Lupě), jdou po jednom a nikdy přes jiné okno, menu ani rozepsané pole. Pořadí: cookies, akce, Lupa.
- **Potvrzení odeslání** překryje celou obrazovku až po úspěchu ze serveru, fokus jde na nadpis a tlačítko vrátí návštěvníka zpět. Při omezeném pohybu se jen ukáže.
- **Chyba odeslání** je okno papírové koule s novým pokusem, telefonem a e-mailem. Po zavření zůstane hláška u tlačítka.