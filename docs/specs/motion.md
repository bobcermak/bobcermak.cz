# Pohyb a scroll

Pokrývá plynulý scroll, animace sekcí, loader a chování při omezeném pohybu. Vzhled jednotlivých sekcí sem nepatří.

Stav: platí.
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