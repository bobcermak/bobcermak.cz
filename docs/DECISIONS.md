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
- **Rozhodnutí:** Lokální SEO a automat na recenze stojí při společném výběru 9 900 Kč místo 11 800 Kč (ceny podle D-033). Úspora se nesčítá s oborovým balíčkem Služby, který recenze už obsahuje.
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
- **Rozhodnutí:** Makety, náhledy projektů a další nová grafika se od teď ukládají do Supabase Storage. Podobu určí návrh v T-073.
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
- **Stav:** Nahrazeno D-033, platí jen ceny kontroly
- **Rozhodnutí:** Ceny webů, modulů, doplňků, grafiky a péče klesly, například START na 7 900 Kč a BYZNYS na 22 900 Kč. Kontrola webu stojí 3 900 Kč, kontrola systému od 6 900 Kč a odečte se z ceny opravy. Zdroj pravdy je dál ceník v Notionu. Oborové balíčky stojí 47 900 Kč (Ubytování), 27 900 Kč (Restaurace) a 40 900 Kč (Služby). Reklama a plán RŮST nové ceny zatím nemají (T-001H).
- **Důvod:** Bob chce nižší ceny.
- **Zamítnuto:** Kontrola o 2 000 Kč levnější.

## D-023: Slogan
- **Datum:** 2026-12-26
- **Stav:** Platí
- **Rozhodnutí:** Slogan je „Postavím, co vaší firmě online chybí.“ na třech řádcích. Místo počtu webů se uvádí „15+ spuštěných projektů“.
- **Důvod:** Bob ho tak chce, je přímější.
- **Zamítnuto:** „Co vaší firmě online chybí, to postavím“.

## D-024: Pracovní Instagram
- **Datum:** 2026-12-26
- **Stav:** Platí
- **Rozhodnutí:** Studio bude mít vlastní profil na Instagramu ve stejném vzhledu jako web. Na osobním profilu zůstane jen odkaz.
- **Důvod:** Pracovní a osobní obsah se nemají míchat.
- **Zamítnuto:** Jeden společný profil.

## D-025: Animace hero, telefon a posouvání
- **Datum:** 2026-12-26
- **Stav:** Platí
- **Rozhodnutí:** Každá stránka má v hero vlastní animaci, homepage jen lehkou. Všechny efekty z počítače mají i dotykovou podobu. Posouvání vyhlazuje Lenis. Okna se už nezavírají rozseknutím, ale srolováním nebo tahem. Upřesňuje D-021.
- **Důvod:** Hero sekce byly statické, telefon působil ochuzeně a rozseknutí se nehodilo.
- **Zamítnuto:** Statické heros, na telefonu jen zjednodušená verze.

## D-026: Právní stránky bez bočního panelu
- **Datum:** 2026-12-26
- **Stav:** Platí
- **Rozhodnutí:** Obsah právních stránek je řada odkazů nahoře.
- **Důvod:** Boční panel se Bobovi nelíbí.
- **Zamítnuto:** Obsah v postranním panelu.

## D-027: Kreslená čára místo posuvníku
- **Datum:** 2026-12-26
- **Stav:** Platí
- **Rozhodnutí:** Posuvník prohlížeče je skrytý. Vpravo se při posouvání kreslí od horního okraje čára s hrotem pastelky, je limetková, na limetkovém pozadí černá, jde za ni chytit a na telefonu je vidět jen při posouvání.
- **Důvod:** Bob chce místo posuvníku něco originálního.
- **Zamítnuto:** Výchozí posuvník.

## D-028: Každá služba má svou stránku
- **Datum:** 2026-12-26
- **Stav:** Platí
- **Rozhodnutí:** Všech 12 služeb v hero vede na vlastní stránku. Přibyly E-shopy, AI chatboti, Zákaznické účty, Dárkové vouchery, Loga a značky a Správa a péče.
- **Důvod:** Dvě různé služby nesmějí vést na stejnou stránku.
- **Zamítnuto:** Společná stránka pro příbuzné služby.

## D-029: Reels na Instagramu studia
- **Datum:** 2026-12-26
- **Stav:** Platí
- **Rozhodnutí:** Obsah studia tvoří příspěvky i reels. Kreslená videa vznikají z vlastního kódu ve stejném stylu jako web, hudba se přidává až v Instagramu.
- **Důvod:** Bob chce na Instagramu i reels.
- **Zamítnuto:** Jen statické příspěvky.

## D-030: Tlačítko menu je žížala s pastelkou
- **Datum:** 2026-12-26
- **Stav:** Platí
- **Rozhodnutí:** Místo dvou čar je v tlačítku menu vlnící se žížala s hrotem pastelky. Natahuje se ke kurzoru a po kliknutí se zauzluje do křížku. Menu samotné se nemění.
- **Důvod:** Bob chce výraznější tlačítko, žížala navazuje na čáry na webu a na posuvník.
- **Zamítnuto:** Obličej, kapka, ukazatel místa na stránce, logo bc.

## D-031: Hovor má vlastní okno
- **Datum:** 2026-12-26
- **Stav:** Platí
- **Rozhodnutí:** Tlačítko „Domluvit hovor“ otevře okno, kde návštěvník vybere jeden z 5 nejbližších pracovních dnů, posune slunce po obloze na hodinu a nechá telefon. Čas je přání zájemce, Bob ho potvrdí. Hovory jsou od pondělí do pátku mezi 15:00 a 20:00. Schválil Bob 2026-12-27.
- **Důvod:** Hovor nemá končit ve formuláři na dotazy.
- **Zamítnuto:** Předvyplněný formulář na dotazy. Rezervační služba třetí strany (další závislost a cookies, čas stejně potvrzuje Bob).

## D-032: Lupa měří přes Google PageSpeed a vlastní čtení stránky
- **Datum:** 2026-12-26
- **Stav:** Platí
- **Rozhodnutí:** Rychlost a zobrazení na telefonu měří Google PageSpeed Insights s vlastním klíčem. Ostatních 6 kontrol čte náš server z kódu zadané stránky. Když jedna část selže, druhá svůj výsledek ukáže.
- **Důvod:** Rychlost jde poznat jen v prohlížeči, ostatní kontroly ne. Volání bez klíče Google 2026-12-26 odmítl kvůli vyčerpanému sdílenému limitu.
- **Zamítnuto:** Jen PageSpeed (neměří náhled při sdílení ani odkazy na telefon a e-mail). Vlastní prohlížeč na serveru (paměť, cena, údržba).

## D-033: Návrat k původním cenám
- **Datum:** 2026-12-26
- **Stav:** Platí
- **Rozhodnutí:** Ceny webů, modulů, doplňků, grafiky, péče i oborových balíčků se vrací na hodnoty před D-022, například START 9 900 Kč a BYZNYS 29 900 Kč. Oborové balíčky stojí 62 900 Kč (Ubytování), 36 900 Kč (Restaurace) a 52 900 Kč (Služby). Kontrola webu zůstává za 3 900 Kč a kontrola systému od 6 900 Kč. Zdroj pravdy je dál ceník v Notionu.
- **Důvod:** Bob chce původní ceny a nechat jen kontrolu.
- **Zamítnuto:** Nižší ceny z D-022.

## D-034: Lupa má vlastní počítadla v nové tabulce
- **Datum:** 2026-12-26
- **Stav:** Platí
- **Rozhodnutí:** Pokusy Lupy počítá nová tabulka `web_check_hits` s jednou databázovou funkcí. Limity jsou 5 kontrol za 10 minut, 20 za den a 3 výsledky na e-mail za den na jednu IP (limit e-mailů schválil Bob 2026-12-26). Ukládá se jen otisk IP na 24 hodin.
- **Důvod:** Lupa volá placený nebo omezený zdroj a posílá e-maily na cizí adresy, takže potřebuje denní limit, který při výpadku raději odmítne.
- **Zamítnuto:** Stávající `rate_limit_check` a `rate_limit_record` (počítají dohromady s formuláři, jejich schéma není v repu a není jisté, že drží pokusy celý den). Limit jen v paměti serveru (na Netlify nevydrží mezi spuštěními).

## D-035: Příspěvky na sítě se plánují přes Buffer
- **Datum:** 2026-12-27
- **Stav:** Platí
- **Rozhodnutí:** Instagram studia a LinkedIn se plánují přes Buffer a jeho MCP. Agent připravuje koncepty, zveřejnění vždy schvaluje Bob. Story a výběry nahrává Bob ručně. Vazba T-078H, T-079, T-081.
- **Důvod:** Obě sítě jsou na jednom místě a koncepty se dají připravit z chatu.
- **Zamítnuto:** Typefully (neumí Instagram). Ruční nahrávání všeho.

## D-036: Nabídka bez reklamy a plánu RŮST, oborové balíčky zůstávají
- **Datum:** 2026-12-27
- **Stav:** Platí
- **Vazby:** T-001H, T-069
- **Rozhodnutí:** Nastavení a správa Meta a Google Ads a plán RŮST se nenabízí a v kalkulačce nejsou. Měsíční plány jsou PÉČE (2 490 Kč) a OBSAH (4 490 Kč). Oborové balíčky zůstávají v cenách podle D-033. Stránky pro obory (FR-006) vzniknou až po spuštění.
- **Důvod:** Ceník má odpovídat D-011. RŮST stál na správě reklam.
- **Zamítnuto:** Reklama a RŮST za staré ceny. Stránky pro obory už ke spuštění (zdržely by ho).

## D-037: Záloha se řídí cenou zakázky
- **Datum:** 2026-12-27
- **Stav:** Platí
- **Vazby:** T-001H, T-054H
- **Rozhodnutí:** Do 20 000 Kč včetně se platí 50 % předem a 50 % před spuštěním. Nad 20 000 Kč se platí 40 % předem, 40 % po schválení návrhu a 20 % při spuštění. Stejné znění je v ceníku i v obchodních podmínkách nového webu.
- **Důvod:** Podmínky na webu tvrdily, že se záloha domlouvá zvlášť, a ceník měl pevná pravidla.
- **Zamítnuto:** Záloha domlouvaná u každé zakázky zvlášť.

## D-038: Podmínky slevy 5 % pod lupou
- **Datum:** 2026-12-27
- **Stav:** Platí
- **Vazby:** T-001H, FR-024
- **Rozhodnutí:** Sleva platí jen z jednorázové ceny, jednou na zákazníka a 30 dní od nalezení. Nesčítá se s oborovým balíčkem. Platnost ověřuje server. Cena po slevě se zaokrouhluje dolů na desetikoruny (doplněno 2026-12-28), zákazník tak nikdy nedostane méně než 5 %.
- **Důvod:** Roční správa a měsíční plány mají zůstat za plnou cenu a balíček už zvýhodněný je.
- **Zamítnuto:** Sleva i z ročních a měsíčních plateb. Sleva bez konce platnosti.

## D-039: Orientační termíny dodání
- **Datum:** 2026-12-27
- **Stav:** Platí
- **Vazby:** T-001H, T-008
- **Rozhodnutí:** START 2 týdny, BYZNYS 4 týdny, web se systémem od 8 týdnů. Web je uvádí jako orientační.
- **Důvod:** Návštěvník chce vedle ceny znát i čas.
- **Zamítnuto:** Web bez termínů.

## D-040: Testy ve Vitestu a Playwrightu proti místní napodobenině
- **Datum:** 2026-12-27
- **Stav:** Platí
- **Vazby:** T-004, T-005
- **Rozhodnutí:** Výpočty a serverové akce testuje Vitest, průchod webem Playwright. Supabase a Resend při testech nahrazuje místní server. Testy pouští agent na konci úkolu a GitHub Actions po každém pushi, bez klíčů.
- **Důvod:** Testy nemohou zapsat do databáze ani poslat e-mail a jdou zkoušet i výpadky. Veřejné repo má GitHub Actions zdarma.
- **Zamítnuto:** Testy proti skutečné databázi (nespolehlivé, výpadek nejde vyvolat). Supabase spuštěná na počítači (potřebuje Docker). Automatické porovnávání snímků (Windows a GitHub kreslí písma jinak). Testy jen na počítači (push bez nich by nikdo nezachytil).

## D-041: Zkoušky mají vlastní schéma a e-maily chodí jen Bobovi
- **Datum:** 2026-12-27
- **Stav:** Platí
- **Vazby:** T-004, T-007
- **Rozhodnutí:** Náhledy a vývoj zapisují do schématu `test` ve stejném projektu Supabase a jejich e-maily chodí jen na `LEAD_TO_EMAIL` s označením `[ZKOUŠKA]`. Prostředí se určí samo z `CONTEXT` od Netlify, mimo Netlify platí `test`. Struktura databáze se verzuje v `supabase/migrations/`, stejný soubor se pouští pro `test` i `public`.
- **Důvod:** Bob chce jeden projekt Supabase. Zkoušky se nesmíchají se skutečnými poptávkami, změny tabulek se zkusí dřív než na ostrých a nic se nepřepíná ručně.
- **Zamítnuto:** Druhý projekt Supabase (další správa a uspávání). Značka u řádku ve stejných tabulkách (změny tabulek by se zkoušely na ostrých datech). Ručně nastavená proměnná (dá se zapomenout).

## D-042: Testy běží jen na počítači
- **Datum:** 2026-12-27
- **Stav:** Platí
- **Vazby:** T-004, T-005
- **Rozhodnutí:** Testy pouští agent na konci úkolu na počítači. GitHub Actions se nepoužívají. Zbytek D-040 (Vitest, Playwright, místní server) platí dál.
- **Důvod:** Bob kontrolu na GitHubu nepotřebuje.
- **Zamítnuto:** GitHub Actions po každém pushi a pull requestu.

## D-043: Na počítači je hlavní menu vidět
- **Datum:** 2026-12-28
- **Stav:** Platí
- **Vazby:** FR-017, D-030
- **Rozhodnutí:** Od šířky 1101 px jsou v hlavičce vidět Projekty, Ceník, Lupa na web a Kontakt. „Spočítat cenu“ se na úvodní stránce přidá až pod úvodní obrazovkou, na ostatních stránkách je vidět hned. Při rolování dolů odkazy spolkne žížala v tlačítku menu, při rolování nahoru je vyplivne. Hamburger zůstává a obsahuje všechno. Na telefonu se nic nemění.
- **Důvod:** Schované menu na počítači nedává najevo, co na webu je.
- **Zamítnuto:** Odkazy viditelné pořád (překážely by v obsahu). Odkazy jen nahoře v hero (níž na stránce by menu bylo zase schované).

## D-044: Kalkulačka začíná potřebou a končí rozsahem a péčí
- **Datum:** 2026-12-28
- **Stav:** Platí
- **Vazby:** T-009, FR-001, D-011
- **Rozhodnutí:** Kalkulačka má tři kroky: co potřebuju, funkce a doplňky, rozsah a péče. Volby „Chci…“ jen předvyberou položky ceníku. Rezervace a denní menu jsou mezi funkcemi bez zvýraznění. Oborový balíček se uplatní sám podle výběru, na obor se web neptá.
- **Důvod:** Začátek z prototypu je rychlý a schválený, třetí krok doplní, co požaduje FR-001.
- **Zamítnuto:** Jen rozsah prototypu (chyběla by péče, předplatné, stránky a spěch). Sedm kroků od oboru podle zadání v Notionu (dlouhé, zahodilo by schválený začátek).

## D-045: Web se systémem se počítá jako součet položek
- **Datum:** 2026-12-28
- **Stav:** Platí
- **Vazby:** T-009, FR-001, D-033
- **Rozhodnutí:** Systém nemá minimální cenu. Stojí BYZNYS, základ systému a vybrané funkce, tedy od 45 700 Kč. Text „od 52 700 Kč“ se změní v ceníku, na webu, v briefu i v Notionu.
- **Důvod:** Cena „od“ má odpovídat tomu, co jde v kalkulačce opravdu poskládat.
- **Zamítnuto:** Minimum 52 700 Kč s doplatkem (musel by se vysvětlovat). Malé funkce jen k velké.

## D-046: Položka se počítá jen do jednoho zvýhodnění
- **Datum:** 2026-12-28
- **Stav:** Platí
- **Vazby:** T-009, D-002
- **Rozhodnutí:** Oborové balíčky, SEO s recenzemi a launch kit se uplatní samy. Každá položka patří nejvýš do jednoho a vybere se kombinace s největší úsporou. Se slevou 5 % se oborový balíček dál nesčítá (D-038), kalkulačka použije to, co vyjde levněji.
- **Důvod:** Jedna úspora se nesmí dát dvakrát a zákazník dostane nejlepší cenu bez hledání.
- **Zamítnuto:** Zvýhodnění nabízet jen jako hotové balíčky (kalkulačka by se rozešla s ceníkem).

## D-047: Neodeslané poptávky hlídá funkce každých 15 minut
- **Datum:** 2026-12-28
- **Stav:** Platí
- **Vazby:** T-009, FR-002, D-009
- **Rozhodnutí:** Plánovaná funkce na Netlify vyzvedne neodeslané kalkulace přes dvě databázové funkce chráněné tajným klíčem a pošle je Bobovi znovu. Když poptávka čeká déle než hodinu, hlásí to kontrolní adresa, kterou sleduje hlídač dostupnosti.
- **Důvod:** Web slibuje odpověď do 24 hodin a veřejný klíč nesmí poptávky číst.
- **Zamítnuto:** Kontrola jednou denně (pozdě). Servisní klíč Supabase na Netlify (přečte a smaže všechno). Druhá e-mailová služba pro upozornění (další účet a zpracovatel údajů).

## D-048: Slevu 5 % nese podepsaný kód
- **Datum:** 2026-12-28
- **Stav:** Platí
- **Vazby:** T-009, FR-024, D-038
- **Rozhodnutí:** Server při nalezení vydá podepsaný kód s datem a při odeslání ho ověří. Jestli zákazník slevu už měl, posoudí Bob podle poptávek.
- **Důvod:** Není potřeba nic ukládat předem a datum v kódu nejde podvrhnout. Po 30 dnech jde slevu najít znovu, to návrh přijímá.
- **Zamítnuto:** Jedna sleva na e-mail v databázi (jiný e-mail ji obejde a kdo pošle opravenou kalkulaci, o slevu přijde). Spuštění bez slevy.

## D-049: START nemá příplatek za spěch
- **Datum:** 2026-12-29
- **Stav:** Platí
- **Vazby:** T-015, T-029, FR-001
- **Rozhodnutí:** Spěch jde jen k balíčku BYZNYS. U START ho kalkulačka nenabídne a server odmítne.
- **Důvod:** START bývá hotový za 2 týdny, spěch slibuje 3 týdny. Zákazník by platil 20 % navíc za nic.
- **Zamítnuto:** Spěch i u START (platba bez protihodnoty).

## D-050: Kalkulačka se ptá na e-mail, poznámku a souhlas
- **Datum:** 2026-12-29
- **Stav:** Platí
- **Vazby:** T-015, T-029, FR-001, D-016
- **Rozhodnutí:** Povinný je e-mail a souhlas, poznámka je nepovinná. Jméno se nesbírá.
- **Důvod:** U kontroly webu a aplikace je potřeba adresa nebo popis, server bez souhlasu nic nepřijme.
- **Zamítnuto:** Jen e-mail (Bob by se musel na adresu webu doptávat). Jméno (k odpovědi není potřeba).

## D-051: Z tiskových grafik jen vizitka a leták
- **Datum:** 2026-12-29
- **Stav:** Platí
- **Vazby:** T-016, T-021, T-072, FR-015
- **Rozhodnutí:** Pro Boba se vyrobí vizitka a leták. Šablona nabídky a faktury a QR stojánek se nevyrábí. Voucher k tisku zatím ne, stačí elektronický.
- **Důvod:** Rozhodl Bob nad soupisem grafik.
- **Zamítnuto:** Vyrobit všechny nakreslené ukázky.

## D-052: Voucher na Bobovy služby se platí převodem na fakturu
- **Datum:** 2026-12-29
- **Stav:** Nahrazeno D-053
- **Vazby:** FR-012
- **Rozhodnutí:** Po objednávce přijde kupujícímu faktura, platí se převodem na účet. Po zaplacení hned odejde e-mail s voucherem. Voucher platí 12 měsíců od zaplacení.
- **Důvod:** Rozhodl Bob.
- **Zamítnuto:** Platba kartou přes platební bránu.

## D-053: Voucher na Bobovy služby se platí QR platbou a Bob ji potvrdí
- **Datum:** 2026-12-29
- **Stav:** Platí
- **Vazby:** FR-012, D-052
- **Rozhodnutí:** Po objednávce uvidí kupující QR platbu s číslem účtu, částkou a variabilním symbolem, stejné údaje přijdou e-mailem. Bob dostane e-mail o objednávce, a až peníze dorazí, klikne na „Zaplaceno“. Tím hned odejde voucher a faktura. Voucher platí 12 měsíců od zaplacení. Automatické hlídání účtu se může přidat později.
- **Důvod:** Funguje s každou bankou, bez poplatku za platbu, a nezaplacené objednávky nemají fakturu.
- **Zamítnuto:** Platba kartou přes bránu (poplatky). Hlídání účtu hned od začátku (závisí na bance). Faktura předem (D-052, nezaplacené by se stornovaly).

## D-054: Obrázky v e-mailech jsou na webu, ne v Supabase
- **Datum:** 2026-12-29
- **Stav:** Platí
- **Vazby:** T-017, T-018, D-019, FR-032
- **Rozhodnutí:** Obrázky e-mailů jsou v repu v `public/email/` a načítají se z bobcermak.cz. Odeslaný soubor se nepřepisuje ani nemaže. Pro tyto obrázky neplatí D-019.
- **Důvod:** Stejná doména jako web, nic nového se nenastavuje a obrázky fungují i ve starých e-mailech.
- **Zamítnuto:** Supabase (úložiště navrhne až T-073 a uspaná databáze by obrázky skryla). Obrázky přiložené v e-mailu (větší zpráva, sponka u přílohy, vyšší riziko spamu).

## D-055: Dotaz je úspěšný, až když e-mail Bobovi odejde
- **Datum:** 2026-12-29
- **Stav:** Platí
- **Vazby:** T-017, T-018, FR-032, FR-016
- **Rozhodnutí:** Když e-mail Bobovi neodejde, návštěvník uvidí chybu s telefonem a e-mailem, i když se dotaz uložil.
- **Důvod:** Dotazy se na rozdíl od kalkulací neposílají znovu, Bob by se o nich nedozvěděl.
- **Zamítnuto:** Opakované odeslání jako u kalkulací (změna databáze a další úkol). Nechat úspěch po uložení (dotaz se tiše ztratí).

## D-056: E-mail má jeden vzhled bez ohledu na režim
- **Datum:** 2026-12-29
- **Stav:** Platí
- **Vazby:** T-018, FR-032
- **Rozhodnutí:** E-maily jsou vždy černé s limetkovou, ve světlém i tmavém režimu stejné. Podklad je neutrální černá místo značkové.
- **Důvod:** Rozhodl Bob: mají být vždy v barvách značky. Bílé pásy navíc Gmail v tmavém režimu přebarvoval a značková černá po zesvětlení zezelenala.
- **Zamítnuto:** Světlá verze s bílými pásy a vlastní tmavý režim (každá aplikace ji přebarvila jinak).

## D-057: Prototyp se převádí do Reactu s vlastním CSS
- **Datum:** 2026-12-29
- **Stav:** Nahrazeno D-063
- **Vazby:** T-019, T-025, D-010
- **Rozhodnutí:** Stránky jsou serverové komponenty, vzhled je v tokenech a CSS Modules se srozumitelnými názvy, animace jsou samostatné funkce s úklidem. Tailwind zůstává na jednoduché rozložení.
- **Důvod:** Schválený vzhled zůstane přesný a kód jde dál upravovat a testovat.
- **Zamítnuto:** Vložit prototyp tak, jak je (hledá prvky po celé stránce a hádal by se s Reactem). Přepsat všechno do tříd Tailwindu (dlouhé a vzhled by se cestou změnil).

## D-058: Stránka projektu je na /projekty/[slug]
- **Datum:** 2026-12-29
- **Stav:** Platí
- **Vazby:** T-019, T-025, FR-007
- **Rozhodnutí:** Přehled je na `/projekty` a projekt na `/projekty/[slug]`. Adresa `/reference` nevznikne.
- **Důvod:** Rozhodl Bob. Na `/projekty` vedou odeslané e-maily, nic se nemusí přesměrovat a vlastní projekty nejsou reference klientů.
- **Zamítnuto:** `/reference/[slug]`.

## D-059: Dotaz a hovor nemají zaškrtávací souhlas
- **Datum:** 2026-12-29
- **Stav:** Platí
- **Vazby:** T-019, T-025, FR-016, D-050
- **Rozhodnutí:** U tlačítka je věta, že údaje slouží jen k odpovědi, a odkaz na osobní údaje. Kalkulačka souhlas má dál.
- **Důvod:** Rozhodl Bob. Návštěvník o odpověď sám žádá. Text potvrdí T-054H.
- **Zamítnuto:** Povinné políčko jako na dnešním webu.

## D-060: Fakturu k voucheru vystaví web ve vlastní řadě
- **Datum:** 2026-12-29
- **Stav:** Platí
- **Vazby:** T-019, T-025, FR-012, D-053
- **Rozhodnutí:** Po potvrzení platby odejde PDF faktura s číslem `V` + rok + pořadí, kopii dostane Bob. Datum úhrady zadává Bob, rok řady je podle dne vystavení. Ostatní fakturace zůstává mimo web.
- **Důvod:** Rozhodl Bob. Kupující má doklad hned a čísla se nepletou s jeho řadou.
- **Zamítnuto:** Fakturu vystavuje Bob ručně.

## D-061: Voucher jde použít jednou a do 14 dní vrátit
- **Datum:** 2026-12-29
- **Stav:** Platí
- **Vazby:** T-019, T-025, FR-012, T-050H, T-054H
- **Rozhodnutí:** Voucher se uplatní najednou, dražší práci zákazník doplatí a zbytek z levnější propadá. Nepoužitý jde vrátit do 14 dní od doručení voucheru. Stránka i podmínky to říkají před objednáním.
- **Důvod:** Rozhodl Bob, je to jednoduché a nikdo nehlídá zůstatek.
- **Zamítnuto:** Čerpání na víckrát. Vrácení kdykoliv během platnosti.

## D-062: Objednávky voucherů spravuje Bob přes tajnou adresu
- **Datum:** 2026-12-29
- **Stav:** Platí
- **Vazby:** T-019, T-025, FR-012, D-053
- **Rozhodnutí:** Každá objednávka má podepsanou adresu, kterou dostane jen Bob e-mailem. Na ní potvrdí platbu, uplatní kód, vrátí peníze nebo pošle e-mail znovu.
- **Důvod:** Nevzniká administrace ani přihlašování. Prodejů bude málo a Bob e-mail podle kódu najde.
- **Zamítnuto:** Administrace s heslem. Potvrzení přímo odkazem v e-mailu (poštovní ochrana ho otevře sama). Ruční úpravy v Supabase.

## D-063: Nový web se píše v Tailwindu
- **Datum:** 2026-12-29
- **Stav:** Platí
- **Vazby:** T-025, T-026, D-010, D-057
- **Rozhodnutí:** Vzhled je v třídách Tailwindu a hodnoty v `@theme` v `app/globals.css`. V CSS zůstávají jen `@keyframes`, varianty a společný základ stránky, CSS Modules se nepoužívají. Z D-057 dál platí serverové komponenty a animace jako samostatné funkce s úklidem.
- **Důvod:** Rozhodl Bob. Zbytek webu Tailwind používá a jeden způsob se líp upravuje. Přepis hotového rámu vzhled nezměnil, vypočtené styly před ním a po něm sedí.
- **Zamítnuto:** CSS Modules podle D-057 (dva způsoby vedle sebe).

## D-064: Krátké kresby jsou ve Web Animations podle prototypu
- **Datum:** 2026-12-29
- **Stav:** Platí
- **Vazby:** T-025, T-026, D-063
- **Rozhodnutí:** Co prototyp kreslí přes CSS nebo `element.animate`, se do webu převezme se stejnými časy a křivkami. GSAP zůstává na časové osy a scroll, Lenis na plynulý scroll.
- **Důvod:** Chtěl Bob, aby animace seděly s prototypem 1:1. GSAP navíc zaokrouhloval délku čáry, takže se logo nekreslilo, jen probliklo.
- **Zamítnuto:** Přepsat všechno do GSAP (jiné zaokrouhlování a křivky). Vložit celý skript prototypu (hledá prvky po celé stránce a hádal by se s Reactem).

## D-065: Homepage má všechny sekce z návrhu, i když jejich cíle ještě nejsou
- **Datum:** 2026-12-30
- **Stav:** Platí
- **Vazby:** T-024, T-025, T-067
- **Rozhodnutí:** Na homepage je všechno z návrhu, i pozvánka k Lupě a vouchery. Jejich odkazy vedou na adresy, které vzniknou v dalších úkolech. Že všechny odkazy něco dělají, se zkontroluje na konci v T-067.
- **Důvod:** Rozhodl Bob. Homepage jde vidět a posoudit celá.
- **Zamítnuto:** Skrýt sekci, dokud nemá cíl. Vést ji zatím na dotaz.

## D-066: Ukázková data nemají viditelný popisek
- **Datum:** 2026-12-31
- **Stav:** Platí
- **Vazby:** T-024, FR-004
- **Rozhodnutí:** Ukázkový údaj je označený jen v kódu příznakem `sample` a atributem `data-sample`. Slovo „Ukázka“ se na webu neukazuje.
- **Důvod:** Rozhodl Bob, popisek se k webu nehodí. Na živý web se ukázková data dál nedostanou, hlídá to test ostrého buildu.
- **Zamítnuto:** Zelený štítek. Šedý popisek bez podkladu.

## D-067: Systém jde poptat bez vybrané funkce
- **Datum:** 2027-01-02
- **Stav:** Platí
- **Vazby:** T-029, AC-001.7
- **Rozhodnutí:** U „Chci systém“ není funkce povinná. Bez ní je cena „od 45 700 Kč“ a v poptávce je „Funkce podle domluvy“.
- **Důvod:** Rozhodl Bob. Zákazník často neví, kterou funkci potřebuje, a kalkulačka ho nemá zastavit.
- **Zamítnuto:** Spočítat ji jako BYZNYS za 29 900 Kč, cena by byla nižší než výsledná. Nechat funkci povinnou.

## D-068: Sekce homepage jsou viditelné, dokud je skript nepřipraví
- **Datum:** 2027-01-02
- **Stav:** Platí
- **Vazby:** T-031, T-032, T-033, FR-033
- **Rozhodnutí:** Obsah sekcí je v HTML hotový a viditelný. Do výchozí polohy animace ho posune až skript, když je část sekce ještě pod obrazovkou. Každá část se přehraje jednou do obnovení stránky a nejvýš 1 s. Telefon má stejné animace s méně kusy, je to výjimka z D-025.
- **Důvod:** Chyba skriptu, pomalé načtení ani vyhledávač nesmí přijít o text. Návštěvník čte a kliká hned.
- **Zamítnuto:** Skrýt obsah v CSS a ukázat ho až animací, při chybě by zůstalo prázdno. Vázat animace na scroll, při rychlém posouvání by zůstaly napůl. Přehrávat je při každém návratu, zdržovaly by při hledání.