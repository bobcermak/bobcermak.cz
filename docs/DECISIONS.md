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
- **Rozhodnutí:** Lokální SEO a automat na recenze stojí při společném výběru 7 400 Kč místo 8 800 Kč (ceny podle D-022). Úspora se nesčítá s oborovým balíčkem Služby, který recenze už obsahuje.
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
- **Stav:** Nahrazeno D-010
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

## D-010: Limetkové hero, logo bc a písma Unbounded a Onest
- **Datum:** 2026-12-25
- **Stav:** Platí
- **Rozhodnutí:** Hero je celé limetkové a obsahuje jen logo, velký nadpis, nakreslené okno, jednu větu a dvě tlačítka, další sekce přes něj přejede. Logo je symbol bc jedním tahem s dodatkem Studio, v hero bílý na černém bloku. Nadpisy jsou v Unbounded, text v Onest. Bloky a tlačítka mají tři rohy oblé a levý dolní ostrý, hlavní tlačítko má ikonu ve vlastním bloku. Místo kurzoru je v hero lupa, jinde rohové závorky.
- **Důvod:** Bob vybral tuhle verzi z předvedených návrhů. Barvy, které se samy kreslí, na ní vyniknou nejvíc.
- **Zamítnuto:** Bílé hero s barevnými kaňkami, úzká písma, oblá tlačítka, 3D tah v hero, fotka v hero, seznam služeb v hero (byl přeplácaný a opakuje se hned pod ním).

## D-011: Nabídka je pro všechny firmy a bez placené reklamy
- **Datum:** 2026-12-25
- **Stav:** Platí
- **Rozhodnutí:** Texty mluví o celé nabídce (weby, systémy, prodej, aplikace, grafika, vylepšení webu) a k firmám z celého Česka. Rezervace, ubytování ani Liberecký kraj web nezdůrazňuje. Správa reklamy se nenabízí, místo ní je grafika a kontrola webu. Část s cenami se jmenuje „Co to bude stát“ a je rozdělená podle toho, co zákazník potřebuje.
- **Důvod:** Bob pracuje pro všechny obory a reklamu přímo nedělá.
- **Zamítnuto:** Nadpis jen o webech a rezervačních systémech, reklama jako služba.

## D-012: Hlavní ukázkou práce je CarElectronic
- **Datum:** 2026-12-25
- **Stav:** Platí
- **Rozhodnutí:** Případová studie na homepage je CarElectronic. Ukazuje ostrý snímek webu, který odkryje tah štětcem, bez rámečku počítače a telefonu.
- **Důvod:** Je to Bobův nejsilnější projekt. Makety zařízení působily lacině.
- **Zamítnuto:** Chata Alexandra jako hlavní projekt, velká fotka projektu hned v druhé sekci.

## D-013: Nový vzhled se ukáže až s novým webem
- **Datum:** 2026-12-25
- **Stav:** Platí
- **Rozhodnutí:** Banner, příspěvky, story a podpis e-mailu jsou připravené, ale zveřejní se až po spuštění nového webu.
- **Důvod:** Odkaz z příspěvku by jinak vedl na starý vzhled.
- **Zamítnuto:** Zveřejnit nový vzhled dřív než web.

## D-014: Hero se seznamem služeb a černé logo bez podkladu
- **Datum:** 2026-12-25
- **Stav:** Platí
- **Rozhodnutí:** Logo v hlavičce je černé, bez černého bloku. Zůstává fixní a mění barvu podle podkladu jako menu, po odscrollování z něj zbude jen značka. Pod první obrazovkou hero je seznam dvanácti služeb s ikonami. Lupa před ním uhne na stranu a najetí kreslí tužka. U okna je samolepka „Hledejte lupou, něco tu je“ a pod lupou je schovaná sleva. Mění část D-010 o logu a seznamu služeb.
- **Důvod:** Bob chtěl vidět celou nabídku hned a logo bez krabičky.
- **Zamítnuto:** Bílé logo na černém bloku, hero bez seznamu služeb.

## D-015: Makety zařízení a stránka v barvách projektu
- **Datum:** 2026-12-25
- **Stav:** Platí
- **Rozhodnutí:** Projekty se ukazují v maketách počítače a telefonu a každý má stránku ve svých barvách a písmu. Vlastní a soutěžní projekty jsou oddělené od klientských. Mění část D-012 o maketách, hlavním projektem zůstává CarElectronic.
- **Důvod:** Bob chce, aby každá reference působila jako samostatný příběh.
- **Zamítnuto:** Stejná šablona pro všechny projekty.

## D-016: Kalkulace se posílá z kalkulačky, formulář je jen na dotazy
- **Datum:** 2026-12-25
- **Stav:** Platí
- **Rozhodnutí:** Poptávka s cenou odchází přímo z kalkulačky nebo konfigurátoru. Kontaktní formulář slouží jen dotazům. Odeslání potvrdí přemalování celé obrazovky.
- **Důvod:** Návštěvník nevyplňuje totéž dvakrát.
- **Zamítnuto:** Přenášet kalkulaci do kontaktního formuláře.

## D-017: AI je samostatná služba
- **Datum:** 2026-12-25
- **Stav:** Platí
- **Rozhodnutí:** Mezi služby patří AI a systémy. Část s cenami se jmenuje „Kolik to stojí“. Mění název z D-011.
- **Důvod:** Bob AI nabízí a původní název zněl neohrabaně.
- **Zamítnuto:** „Co to bude stát“.

## D-018: Malá patička a mobil bez spodní lišty
- **Datum:** 2026-12-25
- **Stav:** Platí
- **Rozhodnutí:** Patička má jen velké bc, LinkedIn, GitHub, Instagram, autorská práva, IČO, právní stránky, odkaz na otevřený kód, „powered by“ a tlačítko Nahoru. Na mobilu není spodní lišta s tlačítky, vpravo nahoře zůstává hamburger.
- **Důvod:** Bob chce jednoduchou patičku jako na dnešním webu a na mobilu volnou obrazovku.
- **Zamítnuto:** Patička s přehledem služeb a kontaktů, lišta „Spočítat cenu“ a „Zavolat“.

## D-019: Grafika se ukládá do Supabase
- **Datum:** 2026-12-25
- **Stav:** Platí
- **Rozhodnutí:** Makety, náhledy projektů a další nová grafika se od teď ukládají do Supabase Storage. Podobu určí návrh v T-014.
- **Důvod:** Grafika je na jednom místě a jde měnit bez nasazení.
- **Zamítnuto:** Obrázky jen v repu.

## D-020: Bez konfigurátoru webu a bez promo videa
- **Datum:** 2026-12-25
- **Stav:** Platí
- **Rozhodnutí:** Stránka „Navrhnout web“ a služba promo video se nedělají. Cenu webu spočítá kalkulačka, konfigurátor zůstává jen pro vouchery.
- **Důvod:** Bob je na webu nechce.
- **Zamítnuto:** Konfigurátor s živou maketou webu a administrace.

## D-021: Hover jako tah štětcem
- **Datum:** 2026-12-25
- **Stav:** Platí
- **Rozhodnutí:** Na odkazech a řádcích ceníku přejede při najetí štětec jako u filtrů v Projektech. Volby a kroky v kalkulačce a konfigurátoru mají jen obyčejnou výplň. Kurzor tužky zůstává. Okna se zavírají pěti různými animacemi.
- **Důvod:** Bob chce výrazný hover, v kalkulačce klidný.
- **Zamítnuto:** Šrafování a podtržení tužkou.

## D-022: Nižší ceny a cena kontroly
- **Datum:** 2026-12-25
- **Stav:** Platí
- **Rozhodnutí:** Ceny webů, modulů, doplňků, grafiky a péče klesly, například START na 7 900 Kč a BYZNYS na 22 900 Kč. Kontrola webu stojí 3 900 Kč, kontrola systému od 6 900 Kč a odečte se z ceny opravy. Zdroj pravdy je dál ceník v Notionu. Oborové balíčky stojí 47 900 Kč (Ubytování), 27 900 Kč (Restaurace) a 40 900 Kč (Služby). Reklama a plán RŮST nové ceny zatím nemají (T-012H).
- **Důvod:** Bob chce nižší ceny.
- **Zamítnuto:** Kontrola o 2 000 Kč levnější.