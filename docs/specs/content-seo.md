# Obsah a SEO

Pokrývá stránky, zdroj jejich obsahu a výstupy pro vyhledávače. Texty měněné v databázi popisuje [site-settings.md](site-settings.md).

Stav: platí.
Kód: `app/`, `types/`, `lib/seo/`, `lib/projects.ts`. Požadavky: FR-004 až FR-007, FR-013, FR-014 (zatím nesplněné).

## Jak funguje

| Adresa | Obsah |
|---|---|
| `/` | hero, o mně, služby, vybrané projekty, kalkulačka, kontakt |
| `/projekty` | všechny projekty s filtry a detailem v okně, aktivita z GitHubu |
| `/cookies`, `/obchodni-podminky`, `/zasady-ochrany-osobnich-udaju` | právní texty |

Stránky se obnovují nejdřív po 5 minutách, protože layout čte nastavení webu s touto platností.

Texty jsou v `types/` a v komponentách. Projekty jsou na dvou místech: vybrané v `types/projects.ts`, všechny v `types/projectCatalog.ts`.

Každá podstránka volá `pageMetadata()`, protože jinak by zdědila adresu a název homepage pro sdílení. Novou stránku je potřeba přidat do `SITE_ROUTES` v `types/site.ts`, odkud ji bere sitemapa i `llms.txt`.

Strukturovaná data skládá `lib/seo/structuredData.ts`, textovou verzi webu pro AI `lib/seo/markdown.ts`. Ceny v obou jsou z nového ceníku ([pricing.md](pricing.md#ceník-v-kódu-a-výpočet)). Část textů je napsaná přímo v nich a `llms-full.txt` obsahuje i free API, která na webu nejsou.

## Značka

Logo nemá společnou komponentu. Při výměně (FR-008) je potřeba projít:

- `components/layout/header/Logo.tsx`, `components/layout/LogoLoader.tsx`, `components/emails/EmailLogo.tsx`
- `lib/helpers/drawBcLogo.ts` (3D visačka) a `.logo-grid-edges` v `app/globals.css`
- barevný pruh v `components/overlays/CookieBanner.tsx`
- ikony v `public/images/assets/`; `logo.webp` kód nepoužívá
- `app/opengraph-image.tsx`, kde dnes logo chybí

## Chyby a výpadky

Aktivita z GitHubu se obnovuje po 30 minutách. Bez `GITHUB_TOKEN` nebo při chybě se použije poslední uložená verze ze Supabase.