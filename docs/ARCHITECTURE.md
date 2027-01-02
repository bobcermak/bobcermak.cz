# Architektura projektu

Přehled toho, jak projekt funguje uvnitř. Soubor se načítá v každém sezení, proto je krátký. Podrobnosti popisují specy v `specs/`.

## Přehled

Jedna Next.js aplikace (App Router) na Netlify. Stránky se generují předem a obsah je v TypeScript souborech v `types/`. Server řeší odeslání kalkulace a zprávy (server actions), čtení nastavení webu a aktivity z GitHubu. Plánovaná funkce `netlify/functions/supabase-keepalive.mts` v pondělí a ve čtvrtek čte tabulku `keepalive`, aby se databáze neuspala. Druhá plánovaná funkce `netlify/functions/lead-retry.mts` každých 15 minut pošle Bobovi kalkulace, u kterých se první e-mail nepovedl.

```mermaid
flowchart LR
  V[Návštěvník] --> S[Stránky a sekce]
  O[Obsah v types/] --> S
  S --> K[Kalkulačka]
  C[Ceny a výpočet] --> K
  K --> A[Server actions]
  S --> F[Dotaz] --> A
  C --> A
  A --> DB[(Supabase)]
  A --> R[Resend: zákazník a Bob]
  DB --> N[Nastavení webu] --> S
  G[GitHub] --> S
```

## Specy

Co který spec pokrývá a kde je jeho kód.

| Spec | Co pokrývá | Kód |
|---|---|---|
| [Kalkulačka a ceny](specs/pricing.md) | ceny, výpočet a výběr v kalkulačce | `lib/pricing.ts`, `types/pricing.ts`, `lib/calculatorChoice.ts`, `components/layout/home/calculator/` |
| [Poptávky a zprávy](specs/inquiries.md) | odeslání, ochrana proti spamu, uložení a e-maily | `lib/actions/`, `lib/services/`, `components/emails/` |
| [E-maily](specs/emails.md) (Lupa a vouchery zatím návrh) | vzhled, texty, stavba a obrázky e-mailů | `components/emails/`, `lib/services/resend/` |
| [Obsah a SEO](specs/content-seo.md) | stránky dnešního i nového webu, odkud berou obsah, metadata, výstupy pro vyhledávače a místa se značkou | `app/`, `types/`, `lib/seo/` |
| [Pohyb a scroll](specs/motion.md) | plynulý scroll, animace, loader, přechod mezi stránkami, kurzor, čára místo posuvníku a omezený pohyb | `lib/motion/`, `components/layout/header/`, `components/layout/menu/`, `components/layout/frame/`, `components/animations/`, `components/layout/wrappers/`, `lib/lenis.ts` |
| [Vzhled](specs/vzhled.md) (schválený návrh) | barvy, písma, rozměry, tlačítka, okna a pohyb nového vzhledu | `app/globals.css`, `components/buttons/`, `components/icons/`, zbytek zatím jen prototyp |
| [Nastavení webu a souhlas](specs/site-settings.md) | texty měněné bez nasazení, akce, cookies a analytika | `contexts/`, `components/overlays/`, `components/analytics/` |
| [Vouchery](specs/vouchers.md) (schválený návrh) | konfigurátor pro podniky, prodej, platba, kód, faktura a uplatnění | zatím není |
| [Testování a zkušební prostředí](specs/testing.md) | ostrý web a zkoušky, zkušební databáze a její změny, zkušební e-maily, automatické testy | `lib/env.ts`, `supabase/`, `scripts/`, `tests/` |
| [Lupa na web](specs/web-check.md) (schválený návrh) | kontrola cizí stránky zdarma, limity, ochrana serveru a výsledek e-mailem | zatím není |

## Otevřené otázky

- Kdo a jak maže poptávky po 3 letech, které web slibuje?