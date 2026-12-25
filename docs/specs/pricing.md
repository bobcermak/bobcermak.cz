# Kalkulačka a ceny

Pokrývá ceny, jejich výpočet a výběr v kalkulačce. Odeslání výběru popisuje [inquiries.md](inquiries.md).

Stav: platí.
Kód: `lib/calculator.ts`, `types/calculator.ts`, `components/layout/calculator/`. Požadavky: FR-001, FR-005 (zatím nesplněné, změní je návrh kalkulačky v2).

## Jak funguje

1. Návštěvník vybere typ projektu (`static`, `admin`, `system`, `app`), počet stránek (1 až 12), doplňky a spěch.
2. `calculatePrice()` sečte základ typu, příplatek za rozsah a doplňky. Spěch násobí součet 1,2 a zaokrouhlí na 500 Kč.
3. Výsledek obsahuje rozmezí do +18 %, cenu před slevou dopočítanou ze `discount` a rozpad položek.
4. Stejná funkce počítá cenu v prohlížeči i na serveru.

Jiná část webu předvybere typ přes `openCalculator(type)`, který vyvolá událost `calculator:select` v okně. Kalkulačka ji zachytí, jen když už je na stránce načtená.

## Data

Jeden zdroj cen zatím v kódu neplatí:

| Co | Kde |
|---|---|
| typy, doplňky, roční správa, koeficient spěchu | `types/calculator.ts` |
| příplatek za rozsah a rozmezí 1,18 | `lib/calculator.ts` |
| příplatek za rozsah znovu jako text | `lib/seo/markdown.ts` |
| text „+20 %“ | `types/calculator.ts`, `lib/calculator.ts`, `CalculatorPanel.tsx` |

Typy projektu používá i sekce služeb (jen předvolbu) a strukturovaná data, roční správu i obchodní podmínky. Zdroj pravdy je ceník v Notionu, do kódu se přepisuje ručně.

Výběr je jen v paměti stránky a po obnovení zmizí.

## Chyby a výpadky

Roční správa není v jednorázové ceně a kalkulačka ji ukazuje zvlášť. Poznámka pod kalkulačkou a obchodní podmínky přesto tvrdí, že v ceně už je.

Výpočet nepotřebuje síť. Neznámý typ projektu se nahradí prvním typem.