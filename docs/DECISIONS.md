# Rozhodnutí

Proč je projekt navržený tak, jak je, a co jsme zamítli.

- Záznamy se nepřepisují. Když se rozhodnutí změní, přidá se nový záznam a u starého se změní jen stav.
- Výjimkou je záznam ve stavu `návrh`. Do schválení návrhu se smí upravit, po schválení se přepne na `Platí`. Když se návrh zruší, záznam se smaže.
- Nejnovější záznam je na konci.

Šablona:

```markdown
## D-000: Název
- **Datum:** RRRR-MM-DD
- **Stav:** návrh | Platí | Nahrazeno D-000 | Přesunuto do architektury A-000
- **Vazby:** T-000 (nepovinné)
- **Rozhodnutí:** Co platí.
- **Důvod:** Proč.
- **Zamítnuto:** Jaké varianty a proč.
```

## D-001: Doplňky u předplatného se platí jednorázově
- **Datum:** 2026-12-25
- **Stav:** Platí
- **Rozhodnutí:** Předplatné pokrývá základní cenu balíčku START nebo BYZNYS a roční správu. Doplňky webu a stránky navíc se účtují jednorázově podle ceníku.
- **Důvod:** Původní výpočet je u předplatného nezapočítal, takže by byly zdarma.
- **Zamítnuto:** Předplatné bez doplňků (zbytečně omezuje nabídku), doplňky v ceně (nekryjí práci).

## D-002: Růstový balíček se v kalkulačce uplatní sám
- **Datum:** 2026-12-25
- **Stav:** Platí
- **Rozhodnutí:** Lokální SEO a automat na recenze stojí při společném výběru 9 900 Kč místo 11 800 Kč. Úspora se nesčítá s oborovým balíčkem Služby, který recenze už obsahuje.
- **Důvod:** Kalkulačka musí dát stejnou cenu jako ceník.
- **Zamítnuto:** Růstový balíček jen na stránce ceníku, protože by se ceny rozcházely.

## D-003: Údaje kalkulačky v2 jdou do nových sloupců tabulky leads
- **Datum:** 2026-12-25
- **Stav:** Platí
- **Rozhodnutí:** Tabulka `leads` se rozšíří migrací, která jen přidává sloupce. Roční cena je v novém sloupci `yearly_price`. Stávající `yearly` se nemění. SQL před spuštěním schvaluje Bob.
- **Důvod:** Databázi používá i živý web, který do `yearly` zapisuje ano/ne.
- **Zamítnuto:** Databáze beze změny (telefon, podnik a obor by byly jen v e-mailu), změna typu sloupce `yearly` (rozbila by živý web).

## D-004: Světlý podklad, tmavé bloky a jedna zelená
- **Datum:** 2026-12-25
- **Stav:** Platí
- **Rozhodnutí:** Web má světlý podklad, černé bloky pro kontrast a zelenou jako jedinou výraznou barvu. Z inspirací se berou bloky s výřezy, obří typografie s pohybem, fotka přes barevnou plochu a zeleně podbarvené nadpisy. Konkrétní podobu určí Claude Design.
- **Důvod:** Dobře se čte, působí důvěryhodně na malé podniky a kreslení zelené na něm vynikne.
- **Zamítnuto:** Tmavý web (pro malé podniky méně důvěryhodný), velké zelené plochy přes celé sekce.

## D-005: Osobní značka připravená na agenturu
- **Datum:** 2026-12-25
- **Stav:** Platí
- **Rozhodnutí:** Značka zůstává Bob Čermák a web mluví v první osobě. Logo je symbol z písmen B a C jedním tahem, který funguje i bez jména. Hlavní barva je zářivá limetkově zelená.
- **Důvod:** Klient dnes kupuje od konkrétního člověka. Samostatný symbol později unese i název agentury a jeden tah se hodí k animaci načítání.
- **Zamítnuto:** Zkratka jako hlavní název (méně osobní), nový název agentury (zatím není potřeba), jen písmo, abstraktní symbol a úprava současného loga.

## D-006: Obsah a termín prvního spuštění
- **Datum:** 2026-12-25
- **Stav:** Platí
- **Rozhodnutí:** Během února 2027 se spustí homepage, ceník, kalkulačka a nové logo. Zůstávají vlastní a soutěžní projekty a vyskakovací okno, to jen se skutečnou nabídkou. 3D visačka a aktivita z GitHubu končí.
- **Důvod:** Leden je na výpočet cen a design, únor na stavbu a testy. Visačka zpomaluje web a GitHub klientům nic neřekne.
- **Zamítnuto:** Spuštění do konce ledna (závisí na hotovém designu), spuštění bez termínu.

## D-007: Vzhled vzniká v Artifacts
- **Datum:** 2026-12-25
- **Stav:** Platí
- **Rozhodnutí:** Vzhled, logo a identitu navrhuje agent v Artifacts, ne Bob v Claude Design. Do kódu jde až návrh, který Bob schválí. Kde D-004 a D-005 zmiňují Claude Design, platí Artifacts.
- **Důvod:** Agent má celý kontext projektu a inspirací, takže ho není potřeba přenášet jinam.
- **Zamítnuto:** Samostatný návrh v Claude Design.

## D-008: Sleva 10 % končí s novým webem
- **Datum:** 2026-12-25
- **Stav:** Platí
- **Rozhodnutí:** Akce „Sleva 10 % pro prvních 5 zájemců“ zůstane na současném webu a do nového se nepřenese. Vyskakovací okno bude jen se skutečnou nabídkou a v záložních textech bude vypnuté.
- **Důvod:** Záložní texty mají akci zapnutou, takže se při výpadku databáze ukáže i vypnutá.
- **Zamítnuto:** Ukončit akci hned na živém webu, přenést ji do nového webu.

## D-009: Neodeslaný e-mail o poptávce se pošle znovu
- **Datum:** 2026-12-25
- **Stav:** Platí
- **Rozhodnutí:** U poptávky se ukládá, jestli Bobovi odešel e-mail. Pravidelná kontrola neodeslané pošle znovu. Podrobnosti určí návrh kalkulačky v2.
- **Důvod:** Dnes se o takové poptávce nikdo nedozví a zákazník přitom vidí úspěch.
- **Zamítnuto:** Denní souhrn, ruční kontrola databáze.