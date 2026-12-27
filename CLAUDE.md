# bobcermak.cz

Prodejní web služeb Boba Čermáka: weby, systémy na míru, AI, mobilní aplikace a grafika. Nepatří do něj administrace klientských webů ani interní agenda (fakturace, leady, kontakty).

Architektura projektu: viz @docs/ARCHITECTURE.md

## Produkt
Pro firmy z celého Česka, které potřebují web, systém, prodej online, aplikaci nebo grafiku. Hlavní akce návštěvníka je spočítat si cenu a poslat poptávku.

## Principy
- Texty vykají, jsou krátké a konkrétní, jen s krátkými pomlčkami. Nic se nevymýšlí (čísla, slevy, reference, tým). Chybějící údaj je označený `[DOPLNIT]`. Ukázková data smí být jen ve vývoji, musí být označená jako ukázková a nesmí se dostat na živý web.
- Animace nesmí zdržet čtení ani CTA. Respektují `prefers-reduced-motion` a na mobilu mají odlehčenou verzi.
- Repo je veřejné. Interní údaje z Notionu (fakturace, leady, kontakty, hodinové odhady a sazby) do gitu nepatří.

## Klíčová rozhodnutí (neměnit bez domluvy)
- Redesign vzniká ve větvi `redesign`. Živý web se nasazuje z větve `production`, každý push do ní je hned vidět. Do spuštění nového webu na ní běží stránka o rekonstrukci.
- Vzhled navrhuje agent v Artifacts podle `docs/design-brief.md` a `docs/inspiration/`. Bob ho schválil 2026-12-26 (T-052H), další změny vzhledu schvaluje zvlášť. Hlavní barva je zářivá limetkově zelená, hlavní motiv jsou barvy, které se při scrollu a přechodech mezi stránkami samy nakreslí.
- Animace jsou v GSAP a Lenis.
- Zdroj pravdy pro ceny je ceník v Notionu. V kódu jsou ceny na jednom místě a cena poptávky se vždy počítá na serveru.
- Čísla úkolů jdou v pořadí práce: nový úkol posune nedokončené za sebou (pravidla v hlavičce `docs/TASKS.md`).

## Názvosloví
- **START, BYZNYS**: balíčky webu (`start`, `byznys`). **Aplikace**: `app`.
- **Modul**: funkce systému (`module`). První modul přidá **systémové jádro** (`core`).
- **Oborový balíček**: zvýhodněná kombinace položek pro obor (`bundles`).
- **Roční správa**: povinný provoz webu (`YEARLY`). **Péče**: volitelný měsíční plán (`care`).
- **Poptávka**: odeslaná kalkulace nebo formulář (`lead`).

## Rizika
- Cena v kalkulačce, na stránce ceníku nebo v e-mailu se rozejde s ceníkem v Notionu.
- Poptávka se neuloží nebo neodejde a návštěvník ani Bob se to nedozví.
- Animace nebo 3D zpomalí web na mobilu nebo oddálí obsah a CTA.
- Změna databáze rozbije živý web, protože ho i redesign obsluhuje stejný Supabase projekt.
- Interní údaje z Notionu uniknou do veřejného repa.

## Stack
- Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, GSAP, Lenis, Three.js.
- Supabase (poptávky, zprávy, nastavení webu), Resend a React Email.
- npm, nasazení na Netlify.

## Příkazy
- Vývoj: `npm run dev`
- Testy: `npm test` (výpočty a akce), `npm run test:e2e` (průchod webem, potřebuje Chrome), `npm run test:preview` (náhled na Netlify, adresa v `PREVIEW_URL`)
- Typy: `npx tsc --noEmit`
- Lint: `npm run lint`
- Build: `npm run build`

## Styl kódu
- Výchozí styl dodávají pravidla workflow. Bez odchylek, kontroluje ESLint.

## Jazyk
- Kód a komentáře: angličtina.
- Dokumentace a texty webu: čeština.