# bobcermak.cz

Prodejní web služeb Boba Čermáka: weby, systémy na míru, AI, mobilní aplikace a grafika. Nepatří do něj administrace klientských webů ani interní agenda (fakturace, leady, kontakty).

Architektura projektu: viz @docs/ARCHITECTURE.md

## Produkt
Pro firmy z celého Česka, které potřebují web, systém, prodej online, aplikaci nebo grafiku. Hlavní akce návštěvníka je spočítat si cenu a poslat poptávku.

## Principy
- Texty vykají, jsou krátké a konkrétní, jen s krátkými pomlčkami. Nic se nevymýšlí (čísla, slevy, reference, tým). Chybějící údaj je označený `[DOPLNIT]`. Ukázková data smí být jen ve vývoji, musí být označená v kódu (viditelný popisek nemají) a nesmí se dostat na živý web.
- Animace nesmí zdržet čtení ani CTA. Respektují `prefers-reduced-motion` a na mobilu mají odlehčenou verzi.
- Repo je veřejné. Interní údaje z Notionu (fakturace, leady, kontakty, hodinové odhady a sazby) do gitu nepatří.

## Klíčová rozhodnutí (neměnit bez domluvy)
- Redesign vzniká ve větvi `redesign`. Živý web se nasazuje z větve `production`, každý push do ní je hned vidět. Do spuštění nového webu na ní běží stránka o rekonstrukci.
- Vzhled navrhuje agent v Artifacts podle `docs/design-brief.md` a `docs/inspiration/`. Bob ho schválil 2026-12-26 (T-088H), další změny vzhledu schvaluje zvlášť. Hlavní barva je zářivá limetkově zelená, hlavní motiv jsou barvy, které se při scrollu a přechodech mezi stránkami samy nakreslí.
- Animace jsou v GSAP a Lenis, krátké kresby v CSS a Web Animations podle prototypu (D-064).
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
- Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, GSAP, Lenis.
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

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
