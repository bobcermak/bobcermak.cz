# Kalkulačka a ceny

Pokrývá ceny, jejich výpočet a výběr v kalkulačce. Odeslání výběru popisuje [inquiries.md](inquiries.md).

Stav: platí. Vazby: T-025, T-029.
Kód: nový ceník `types/pricing.ts` a výpočet `lib/pricing.ts`, kód slevy `lib/discount.ts` a `app/api/discount/route.ts`, stará kalkulačka `lib/calculator.ts`, `types/calculator.ts`, `components/layout/calculator/`. Požadavky: FR-001, FR-005 (zatím nesplněné, změní je návrh kalkulačky v2).

## Jak funguje

Kalkulačka na webu, její e-maily a obchodní podmínky zatím používají starý ceník a výpočet, dokud je T-029 nenahradí. Strukturovaná data a texty pro vyhledávače už berou nový ceník ([níže](#ceník-v-kódu-a-výpočet)), proto se do té doby ceny liší. Větev `redesign` se s oběma ceníky nesmí nasadit.

1. Návštěvník vybere typ projektu (`static`, `admin`, `system`, `app`), počet stránek (1 až 12), doplňky a spěch.
2. `calculatePrice()` sečte základ typu, příplatek za rozsah a doplňky. Spěch násobí součet 1,2 a zaokrouhlí na 500 Kč.
3. Výsledek obsahuje rozmezí do +18 %, cenu před slevou dopočítanou ze `discount` a rozpad položek.
4. Stejná funkce počítá cenu v prohlížeči i na serveru.

Jiná část webu předvybere typ přes `openCalculator(type)`, který vyvolá událost `calculator:select` v okně. Kalkulačka ji zachytí, jen když už je na stránce načtená. Od nové homepage ji nic nevolá, smaže ji T-029.

## Data

Ceny staré kalkulačky:

| Co | Kde |
|---|---|
| typy, doplňky, roční správa, koeficient spěchu | `types/calculator.ts` |
| příplatek za rozsah a rozmezí 1,18 | `lib/calculator.ts` |
| text „+20 %“ | `types/calculator.ts`, `lib/calculator.ts`, `CalculatorPanel.tsx` |

Typy projektu používá i sekce služeb (jen předvolbu), roční správu i obchodní podmínky. Zdroj pravdy je ceník v Notionu, do `types/pricing.ts` se přepisuje ručně.

Výběr je jen v paměti stránky a po obnovení zmizí.

## Chyby a výpadky

Roční správa není v jednorázové ceně a kalkulačka ji ukazuje zvlášť. Poznámka pod kalkulačkou a obchodní podmínky přesto tvrdí, že v ceně už je.

Výpočet nepotřebuje síť. Neznámý typ projektu se nahradí prvním typem.

## Ceník v kódu a výpočet

Všechny ceny nového ceníku jsou v `types/pricing.ts` s verzí ceníku (`PRICING_VERSION`). Berou je strukturovaná data a texty pro vyhledávače. Kalkulačka a e-maily je začnou brát s T-011 a T-029, stránka ceníku s [návrhem stránek](content-seo.md#ceník-návrh).

Každá položka má `id` shodné s ID v ceníku v Notionu, pokud ho tam má, název, cenu, skupinu (`base`, `module`, `extra`, `design`, `service`) a případně značku „od“. Výběr návštěvníka:

| Pole | Hodnoty |
|---|---|
| `base` | `start`, `byznys`, `app`, `none` (jen grafika, kontrola nebo vylepšení webu) |
| `pages` | 1 až 12, 12 znamená 12 a víc |
| `items` | ID položek |
| `langs` | počet dalších jazyků, 0 až 5; `lang` je v `items`, právě když je aspoň 1 |
| `care` | `none`, `pece`, `obsah` |
| `payment` | `once`, `subscription` |
| `rush` | ano, ne |

Co jde ke kterému základu:

| Základ | Funkce systému | Doplňky | Grafika | Kontrola |
|---|---|---|---|---|
| `start` | ne | `lang`, `local-seo`, `reviews` | ano | ne |
| `byznys` | ano | všechny | ano | ne |
| `app` | ne | ne | ano | ne |
| `none` | ne | `ai`, `local-seo`, `reviews` | ano | ano |

Pravidla výběru:

- START má 1 až 3 stránky. Víc jde jen s BYZNYS.
- Celá značka obsahuje logo, vizitky a šablony na sítě, proto s nimi nejde vybrat zároveň.
- U `none` musí být vybraná aspoň jedna položka.
- BYZNYS má v ceně 7 stránek. 8 až 11 stránek stojí 6 000 Kč navíc, 12 a víc od 12 000 Kč.
- Funkce systému (`module`) jdou jen s BYZNYS. První přidá jednou základ systému (`core`).
- `payments` je u `vouchers` a `eshop` v ceně, tehdy se neúčtuje.
- `app` a `none` nemají počet stránek, péči, předplatné ani spěch.
- Předplatné jde jen u START a BYZNYS bez funkcí systému a bez spěchu.
- Neplatnou kombinaci výpočet odmítne, neopravuje ji potichu. Důvod vrátí `checkSelection()`, `calculate()` na takovém výběru skončí chybou.
- „Asistent na míru“ nemá cenu, proto ho výpočet odmítne také.

Výpočet v tomto pořadí:

1. Součet vybraných položek. U předplatného bez ceny základu.
2. Zvýhodnění: oborové balíčky (`ubytovani`, `restaurace`, `sluzby`), SEO s recenzemi a launch kit. Každá položka, včetně základu, se započítá nejvýš do jednoho. Vybere se kombinace s největší úsporou. Oborový balíček jen k BYZNYS a ne k předplatnému.
3. Spěch: 20 % z webu, stránek, funkcí a doplňků po odečtení celé úspory oborového balíčku a SEO s recenzemi, zaokrouhleno na stokoruny. Z grafiky se nepočítá. Restaurace se spěchem tak stojí 43 300 Kč.
4. Sleva 5 %, když je platná: z celé jednorázové ceny, výsledek dolů na desetikoruny. S oborovým balíčkem se nesčítá, proto se cena spočítá s balíčkem i bez něj se slevou a použije se nižší.
5. Ročně: BYZNYS a START 6 000 Kč, s funkcí systému 12 000 Kč, u předplatného a `none` 0, u `app` podle rozsahu.
6. Měsíčně: předplatné a péče. První rok: jednorázově + ročně + 12 × měsíčně. U `app` se první rok neuvádí.

Výsledek nese značku „od“, když ji má některá položka nebo je vybraných 12 a víc stránek. Výpočet je jedna funkce `calculate()` bez závislosti na prohlížeči, aby ji mohl použít i server. „Web se systémem“ stojí od 45 700 Kč (BYZNYS, základ systému a nejlevnější funkce).

## Kroky kalkulačky (návrh)

1. **Co potřebuju:** osm voleb „Chci…“ z prototypu. Volba jen nastaví `base` a předvybere položky, vlastní cenu nemá.
2. **Funkce a doplňky:** položky, které jdou k vybranému základu. Patří sem i rezervace termínů, rezervace ubytování a denní menu, bez zvýraznění (D-011).
3. **Rozsah a péče:** počet stránek, spěch, péče a způsob platby. Krok je jen u `start` a `byznys`.

- „Chci systém“ chce aspoň jednu funkci. Do té doby je místo součtu „od 45 700 Kč“ a tlačítko řekne, co vybrat.
- Spěch jde jen s BYZNYS (D-049). U `start` se nenabídne, `checkSelection()` ho odmítne a při přechodu na START se vypne s hláškou.
- START s víc než 3 stránkami nabídne přechod na BYZNYS a ukáže rozdíl ceny.
- Nedostupná volba zůstane vidět s důvodem, například „Předplatné jde jen bez funkcí systému“. Když výběr znemožní už zvolenou platbu nebo spěch, volba se vypne a kalkulačka to napíše.
- „Asistent na míru“ cenu nemá, místo odeslání nabídne hovor.
- K odeslání stačí e-mail a souhlas, poznámka je nepovinná (D-050).
- Cena jednorázově, ročně, měsíčně a za první rok i úspora jsou vidět po celou dobu, na mobilu dole. Nulové řádky se neukazují.
- Mezi kroky jde přecházet bez ztráty výběru. Výběr zůstane v kartě prohlížeče i po obnovení stránky, po změně verze ceníku se jen přepočítá.
- Předvolbu z jiné stránky nese adresa, takže funguje i při příchodu odjinud.

Vzhled všech kroků a stavů odpovídá prototypu ([vzhled.md](vzhled.md#kalkulačka)).

## Sleva 5 %

Adresa `POST /api/discount` vydá kód s časem nalezení podepsaný klíčem `DISCOUNT_SECRET` (`lib/discount.ts`). Kód platí 30 dní. Při odeslání ho server ověří a slevu započítá sám ([výpočet](#ceník-v-kódu-a-výpočet)).

- Sleva se uvede v obou e-mailech s datem nalezení. Potvrzení zákazníkovi říká, že platí jednou na zákazníka. Jestli ji už měl, posoudí Bob (D-048).
- Když je levnější oborový balíček nebo jednorázově není co platit, sleva se neuplatní a nikam se nezapíše.
- Neplatný nebo prošlý kód poptávku nezastaví. Když se cena liší od té, kterou návštěvník viděl, server nic neuloží ani neodešle a vrátí novou cenu k potvrzení. Když by sleva jinak platila, přidá vysvětlení.
- Po 30 dnech jde slevu najít znovu a server vydá nový kód.
- Bez `DISCOUNT_SECRET` se kódy nevydávají ani neuplatní.

### V prohlížeči (návrh)

Kód najde a uloží [lupa v hero](content-seo.md#sleva-pod-lupou). Kalkulačka si ho přečte přes `readSavedDiscount()`, slevu ukáže a kód odešle s poptávkou. Kalkulačku přidá T-029.