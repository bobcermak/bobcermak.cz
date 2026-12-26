# Úkoly

## Číslování
- Nadpis záznamu je pouze ID (`### T-001`); název je v poli `Název`.
- ID jdou postupně bez mezer: nové ID = nejvyšší existující ID v celém souboru + 1. Žádné číslo se nevynechává ani nerezervuje dopředu.
- Úkol, který závisí čistě na práci člověka, má za číslem písmeno H (`T-007H`). Číslo sdílí stejnou řadu jako ostatní úkoly, H řadu nepřerušuje.
- ID se nepřečíslovává, nepoužívá znovu a záznam se nemaže (zrušený úkol zůstává se stavem `zrušeno`), takže řada nikdy nemá díru.

## Sprinty
- Úkoly jsou rozdělené do sprintů. Každý sprint má sekci `## Sprint N (RRRR-MM-DD až RRRR-MM-DD)` s polem `Cíl` a pod ní své úkoly. Sprinty jdou za sebou bez mezer v číslech i v datech, délku určuje `sprintDays` v `.claude/workflow.json`.
- Úkol, který zatím do žádného sprintu nepatří, je v sekci `## Backlog` na konci souboru.
- Do kterého sprintu nový úkol patří, se domlouvá s uživatelem. Přesun do jiného sprintu přesune celý záznam, ID se nemění.
- Když sprint skončí, dokončené a zrušené úkoly v něm zůstanou. Nedokončené se po domluvě s uživatelem přesunou do dalšího sprintu nebo do backlogu a do `Poznámky` se připíše, ze kterého sprintu přišly.
- Nový sprint se zakládá, když dnešní datum je za koncem posledního sprintu a vzniká nebo se přesouvá úkol. Navazuje datem na předchozí.

## Pravidla úkolů
- Pořadí v souboru není závislost; závislosti jsou pouze v poli `Závislosti`.
- Implementační úkol má ve `Vazby` kritéria `AC-xxx.y`, která splní. Oprava chyby nebo refaktoring odkazuje na kritérium, které oprava splní, nebo nemá vazbu. Ostatní úkoly odkazují na `D-xxx`, nebo nemají vazbu.
- Stavy: `nezahajeno` → `dokonceno`, případně `blokovano` nebo `zruseno`. Úkol ke změně chování vzniká až se schváleným návrhem.
- `dokonceno` vyžaduje vyplněné pole `Ověření` se skutečným výsledkem. Úkol, který měnil chování projektu, má upravené dotčené specy a jeho návrhy jsou přepsané na platný text.
- Nadřazený úkol (`Typ: funkce`) zastřešuje podúkoly, které mají pole `Rodič`. Je `dokonceno`, až když v dokumentaci projektu nezůstal žádný jeho návrh, jeho požadavky jsou ve stavu `platí` a rozhraní jsou zapsaná v architektuře systému (když existuje). Podúkoly mohou být v různých sprintech.
- Blokovaný úkol má důvod a podmínku odblokování; zrušený zachová důvod a jeho návrhy se smažou.
- Když má projekt v `.claude/workflow.json` klíč `notionTasksDatabase`, je v Notionu zrcadlo tohoto souboru. Zdrojem pravdy je tento soubor, změny se do Notionu jen zapisují.

## Vzor sprintu (není sprint)

```markdown
## Sprint 1 (2026-01-05 až 2026-01-18)

- Cíl: Co má být na konci sprintu hotové a vidět.

### T-001
```

## Vzor záznamu (není úkol, nevyčerpává ID)

```markdown
### T-001

- Název: Stručný lidský název.
- Cíl: Pozorovatelný výsledek.
- Rodič: T-xxx, nebo žádný.
- Vazby: AC-xxx.y, D-xxx, nebo žádné.
- Rozsah: Co se mění; co je výslovně mimo úkol.
- Závislosti: T-xxx, nebo žádné.
- Riziko: Hlavní relevantní riziko.
- Hotovo když: Kritéria z `Vazby` jsou ověřená; případné další podmínky.
- Ověření:
  - Plán: Jaké kontroly se provedou a jak.
  - Výsledek: (vyplnit po provedení) revize, příkaz/postup, výstup,
    prostředí, neprovedené kontroly, odchylky.
- Stav: nezahajeno
- Poznámky: (volitelné) důvod blokace/zrušení, odkaz na akceptaci.
```

## Vzor nadřazeného úkolu funkce (není úkol, nevyčerpává ID)

```markdown
### T-002

- Název: Stručný lidský název funkce.
- Typ: funkce
- Požadavky: FR-xxx, NFR-xxx.
- Rozhraní: Rozhraní v architektuře systému, která funkce mění, nebo žádná.
- Rizika: Každé relevantní riziko ze sekce `Rizika` v `CLAUDE.md` → AC-xxx.y,
  nebo „netýká se“ s důvodem.
- Stav: nezahajeno
- Poznámky: (volitelné)
```

## Sprint 1 (2026-12-28 až 2027-01-10)

- Cíl: Nový ceník v kódu, výpočet kalkulačky v2 s testy, uložení poptávky a přepočet ceny na serveru. Bez nového vzhledu, ten se nejdřív zapíše do specu (T-013).

## Sprint 2 (2027-01-11 až 2027-01-24)

- Cíl: Lupa na web zkontroluje skutečnou stránku a pošle výsledek na e-mail. Měření od Googlu se připojí jako poslední.

### T-028

- Název: Lupa na web, kontrola zdarma.
- Typ: funkce
- Požadavky: FR-025.
- Rozhraní: žádná.
- Rizika: Poptávka se neuloží nebo neodejde → AC-025.5, AC-025.6. Animace zpomalí web nebo oddálí obsah → AC-025.8. Změna databáze rozbije živý web → netýká se stávajících tabulek, vzniká jen nová `web_check_hits` (D-034), ověří T-029. Rozdílná cena → netýká se, cenu placené kontroly popisuje FR-021. Únik interních údajů → netýká se, Lupa žádné nečte.
- Stav: nezahajeno
- Poznámky: Návrh schválil Bob 2026-12-26.

### T-029

- Název: Přijmout adresu a hlídat limity.
- Cíl: Server přijme jen veřejnou adresu, vydá povolení a po vyčerpání limitu odmítne.
- Rodič: T-028.
- Vazby: AC-025.3, D-034.
- Rozsah: `web-check.md#ochrana`, `web-check.md#konfigurace`: SQL pro `web_check_hits`, ověření adresy a IP, podepsané povolení. Stahování stránky je mimo úkol.
- Závislosti: žádné.
- Riziko: Změna databáze zasáhne živý web, nebo limit při výpadku pustí všechny.
- Hotovo když: Kritérium je ověřené pro adresy a limity a Bob schválil SQL před spuštěním.
- Ověření:
  - Plán: Testy zakázaných adres, změny IP mezi překladem a spojením, souběžných pokusů a nedostupného počítadla.
  - Výsledek:
- Stav: nezahajeno
- Poznámky: Návrh schválil Bob 2026-12-26.

### T-030

- Název: Přečíst stránku a vrátit 6 kontrol.
- Cíl: Po zadání adresy vrátí server 6 pravdivých výsledků s vysvětlením.
- Rodič: T-028.
- Vazby: AC-025.1, AC-025.2, AC-025.3, AC-025.7.
- Rozsah: `web-check.md#kontroly`: stažení stránky, přesměrování, obrázky a 6 vlastních kontrol. Google je v T-034.
- Závislosti: T-029.
- Riziko: Lupa označí za chybu něco, co jen nepřečetla.
- Hotovo když: Kritéria z `Vazby` jsou ověřená pro vlastní čtení.
- Ověření:
  - Plán: Testy na uložených ukázkách stránek (chyby, JavaScript, ochrana proti robotům, neplatný certifikát) a ruční zkouška na několika webech.
  - Výsledek:
- Stav: nezahajeno
- Poznámky: Návrh schválil Bob 2026-12-26.

### T-031

- Název: Postavit stránku Lupy s výsledkem.
- Cíl: Návštěvník zadá adresu na `/lupa` a vidí skutečný průběh a výsledek.
- Rodič: T-028.
- Vazby: AC-025.2, AC-025.4, AC-025.8.
- Rozsah: `web-check.md#jak-funguje`, `web-check.md#stavy`: stránka podle prototypu, stavy, pozvánka na ostatních stránkách a skrytí polí před Clarity. Než bude hotové T-034, stránka ukazuje jen 6 kontrol.
- Závislosti: T-013, T-030.
- Riziko: Animace zdrží výsledek nebo ho nepřečte čtečka.
- Hotovo když: Kritéria z `Vazby` jsou ověřená, u AC-025.4 s nedostupným Googlem.
- Ověření:
  - Plán: Průchod stavů na 390 a 1440 px, klávesnicí, čtečkou a s omezeným pohybem.
  - Výsledek:
- Stav: nezahajeno
- Poznámky: Návrh schválil Bob 2026-12-26.

### T-032

- Název: Poslat výsledek na e-mail.
- Cíl: Návštěvník dostane výsledek a Bob o něm ví.
- Rodič: T-028.
- Vazby: AC-025.5, AC-025.6, AC-025.7, AC-025.9.
- Rozsah: `web-check.md#data`, `web-check.md#chyby-a-výpadky`: e-mail, uložení zprávy, kopie Bobovi, limit 3 za den a doplnění zásad soukromí.
- Závislosti: T-031.
- Riziko: Přes Lupu půjde posílat spam, nebo se výsledek ztratí.
- Hotovo když: Kritéria z `Vazby` jsou ověřená.
- Ověření:
  - Plán: Nejdřív ověřit, že `messages` přijme zdroj `lupa`. Zkušební odeslání Bobovi, test podvrženého výsledku, limitu a výpadku uložení i e-mailu.
  - Výsledek:
- Stav: nezahajeno
- Poznámky: Návrh schválil Bob 2026-12-26.

### T-033H

- Název: Založit klíč pro Google PageSpeed.
- Cíl: Lupa má vlastní klíč a je známý jeho denní limit.
- Rodič: T-028.
- Vazby: D-032.
- Rozsah: Bob v Google Cloud založí klíč omezený na PageSpeed Insights API, uloží ho na Netlify a zapíše denní limit.
- Závislosti: žádné.
- Riziko: Klíč se dostane do veřejného repa.
- Hotovo když: Klíč je na Netlify, zkušební dotaz projde a hodnota `WEB_CHECK_DAILY_MAX` je určená.
- Ověření:
  - Plán: Zkušební dotaz s klíčem.
  - Výsledek:
- Stav: nezahajeno
- Poznámky: Bob chce klíč zakládat až na konci. Postup dostane v chatu.

### T-034

- Název: Připojit rychlost a zobrazení na telefonu od Googlu.
- Cíl: Lupa ukazuje všech 8 kontrol.
- Rodič: T-028.
- Vazby: AC-025.1, AC-025.4, D-032.
- Rozsah: Dvě kontroly od Googlu ve `web-check.md#kontroly`, denní strop volání a nový pokus po výpadku.
- Závislosti: T-031, T-033H.
- Riziko: Měření trvá déle než strop funkce na Netlify.
- Hotovo když: Kritéria z `Vazby` jsou ověřená a ve specu nezůstal návrh.
- Ověření:
  - Plán: Test s nedostupným Googlem, měření doby na několika webech a kontrola, které audity Lighthouse vrací pro telefon.
  - Výsledek:
- Stav: nezahajeno
- Poznámky: Návrh schválil Bob 2026-12-26.

## Backlog

### T-001H

- Název: Dodat skutečná data místo ukázkových.
- Cíl: Bob dodá recenze (text, jméno, podnik, fotka, případně video a souhlas), počet webů, roky praxe a hodnocení, ocenění, délky kroků spolupráce, odkaz na Instagram, období k číslu +2 000 %, výběr nejlepších projektů a u CarElectronic problém, výsledek a vyjádření klienta.
- Rodič: žádný.
- Vazby: žádné.
- Rozsah: Podklady pro první spuštění včetně případové studie CarElectronic (D-012). Fotka Boba je nepovinná.
- Závislosti: žádné.
- Riziko: Bez podkladů se spuštění zdrží, nebo se příslušné sekce nezobrazí.
- Hotovo když: Bob dodá podklady, nebo u chybějících rozhodne, že se sekce skryje.
- Ověření:
  - Plán: Kontrola podkladů proti seznamu a kontrola souhlasů.
  - Výsledek:
- Stav: nezahajeno

### T-002

- Název: Nahradit ukázková data před spuštěním.
- Cíl: Na živém webu není žádný ukázkový údaj.
- Rodič: žádný.
- Vazby: AC-004.2, AC-014.2.
- Rozsah: Nahrazení recenzí, videí, fotek a čísel, skrytí sekcí bez skutečných dat. Poslední krok před sloučením do `main`.
- Závislosti: T-001H.
- Riziko: Vymyšlená recenze nebo číslo na živém webu klame zákazníky.
- Hotovo když: Kritéria z `Vazby` jsou ověřená a hledání označení ukázkových dat a `[DOPLNIT]` v kódu nic nenajde.
- Ověření:
  - Plán: Hledání v kódu, build a průchod všech stránek náhledu.
  - Výsledek:
- Stav: nezahajeno

### T-003

- Název: Nastavit workflow a zadání redesignu.
- Cíl: Repo má workflow, architekturu, požadavky, rozhodnutí a zadání vzhledu.
- Rodič: žádný.
- Vazby: D-003, D-006, D-007.
- Rozsah: Větev `redesign`, soubory v `docs/` a `.claude/`. Kód webu je mimo úkol.
- Závislosti: žádné.
- Riziko: Zastaralé zadání svede další práci špatným směrem.
- Hotovo když: Dokumentace je schválená a commitnutá.
- Ověření:
  - Plán: Kontrola obsahu commitu.
  - Výsledek: commit 3c7016b ve větvi `redesign`, požadavky a architekturu schválil Bob 2026-12-25.
- Stav: dokonceno

### T-004H

- Název: Nasadit opravu roční správy v obchodních podmínkách.
- Cíl: Živý web netvrdí, že roční správa je v jednorázové ceně.
- Rodič: žádný.
- Vazby: žádné.
- Rozsah: Commit 26656df ve větvi `redesign` mění jednu větu v podmínkách a jednu u kalkulačky. Vzhled je mimo úkol.
- Závislosti: žádné.
- Riziko: Do nasazení si web v podmínkách a v kalkulačce odporuje.
- Hotovo když: Oprava je v `main` a na živém webu.
- Ověření:
  - Plán: Otevřít živé obchodní podmínky a kalkulačku.
  - Výsledek:
- Stav: blokovano
- Poznámky: Oprava je jen lokálně ve větvi `redesign`, do `main` se přenese jako samostatný commit. Odblokuje ji Bobův souhlas s nasazením.

### T-005

- Název: Navrhnout logo a identitu.
- Cíl: Hotové logo bc, barvy, písma, tlačítka a ukázky použití v Artifacts.
- Rodič: žádný.
- Vazby: D-005, D-010.
- Rozsah: Části Logo, Barvy a písma, Tlačítka, V praxi, Pohyb v https://claude.ai/artifact/NVka9489uwN5SaBmn4tJvf. Výměna loga v kódu je mimo úkol.
- Závislosti: T-003.
- Riziko: Logo nebude čitelné v malé velikosti.
- Hotovo když: Bob vybral směr loga a vizuálu.
- Ověření:
  - Plán: Ukázky loga od 16 px na bílé, černé a limetkové.
  - Výsledek: Bob vybral směr 2 a písma 2026-12-25. Měření kontrastu a kontrola v kódu (AC-008.1, AC-015.1 až AC-015.3) zbývají na implementaci.
- Stav: dokonceno

### T-006

- Název: Navrhnout homepage jako klikací prototyp.
- Cíl: Celá homepage pro mobil a desktop v Artifacts, se všemi animacemi a kalkulačkou s výběrem funkcí.
- Rodič: žádný.
- Vazby: D-010 až D-012, D-014 až D-018.
- Rozsah: Část Web v https://claude.ai/artifact/NVka9489uwN5SaBmn4tJvf. Je to samostatné HTML, do kódu webu se nepřenáší.
- Závislosti: T-005.
- Riziko: Prototyp se rozejde s požadavky.
- Hotovo když: Bob schválí vzhled (T-009H).
- Ověření:
  - Plán: Snímky v šesti rozměrech od 390 do 2560 px, průchod tlačítek a výpočtů.
  - Výsledek: 2026-12-25 v Chrome: hero sahá do kraje ve všech pěti desktopových rozměrech, nic nepřetéká do strany, ceny kalkulačky odpovídají ceníku u devíti zkušebních výběrů, kalkulace se odesílá přímo z kalkulačky, menu se vejde na výšku v šesti rozměrech. Neproběhla kontrola na skutečném telefonu.
- Stav: dokonceno
- Poznámky: Schválil Bob 2026-12-26 (T-009H).

### T-007

- Název: Připravit materiály na sítě a podpis e-mailu.
- Cíl: LinkedIn banner a příspěvek, tři připnuté příspěvky, story a obaly výběrů na Instagram, podpis e-mailu.
- Rodič: žádný.
- Vazby: D-013.
- Rozsah: Části Sociální sítě a Podpis e-mailu v https://claude.ai/artifact/NVka9489uwN5SaBmn4tJvf, soubory má Bob u sebe. Zveřejnění je mimo úkol.
- Závislosti: T-005.
- Riziko: Materiály se zveřejní dřív než nový web.
- Hotovo když: Bob má soubory a texty ke zkopírování.
- Ověření:
  - Plán: Kontrola rozměrů a textů.
  - Výsledek: obrázky a texty předané 2026-12-25, texty a obrázky sladěné s novou homepage tentýž den, zveřejnění až po spuštění podle D-013.
- Stav: dokonceno

### T-008

- Název: Navrhnout zbylé stránky.
- Cíl: Návrh ceníku, přehledu a detailu projektů, stránek služeb, právních stránek, 404, cookies, vyskakovacího okna a přechodu mezi stránkami.
- Rodič: žádný.
- Vazby: D-015, D-017, D-018.
- Rozsah: Jen návrh v Artifacts. Konfigurátory a vouchery řeší T-010.
- Závislosti: T-006.
- Riziko: Stránky budou působit jako jiný web než homepage.
- Hotovo když: Bob schválí každou stránku.
- Ověření:
  - Plán: Snímky mobilu a desktopu, průchod stavů kalkulačky.
  - Výsledek: snímky 390 a 1440 px a průchod v Chrome 2026-12-25: nic nepřetéká do strany, žádný odkaz nevede do prázdna, 12 projektů jde otevřít. Neproběhla kontrola na skutečném telefonu.
- Stav: dokonceno
- Poznámky: Schválil Bob 2026-12-26 (T-009H).

### T-009H

- Název: Schválit vzhled webu.
- Cíl: Je jasné, co se bude programovat.
- Rodič: žádný.
- Vazby: D-007.
- Rozsah: Bob projde prototyp z T-006, T-008 a T-010 na počítači i telefonu a napíše připomínky, nebo „schvaluju vzhled“.
- Závislosti: žádné.
- Riziko: Bez schválení stojí celé programování vzhledu.
- Hotovo když: Bob výslovně schválí vzhled.
- Ověření:
  - Plán: Zpráva od Boba.
  - Výsledek: Bob 2026-12-26 potvrdil „Ano, schvaluji vzhled“ pro celý prototyp.
- Stav: dokonceno

### T-010

- Název: Navrhnout konfigurátor voucheru a vouchery.
- Cíl: Schválený návrh konfigurátoru a šablon voucherů.
- Rodič: žádný.
- Vazby: D-011.
- Rozsah: Jen návrh v Artifacts. Šablony nejsou zaměřené na jeden obor.
- Závislosti: T-008.
- Riziko: Velký rozsah zdrží první spuštění.
- Hotovo když: Bob schválí návrhy.
- Ověření:
  - Plán: Snímky mobilu a desktopu, průchod kroků.
  - Výsledek: 2026-12-25 v Chrome: cena BYZNYS s poptávkami a vouchery vyšla 65 600 Kč podle ceníku, kód voucheru jde uplatnit jen jednou, snímky 390 a 1440 px bez přetečení. Tisk PDF není ověřený.
- Stav: dokonceno
- Poznámky: Schválil Bob 2026-12-26 (T-009H).

### T-011

- Název: Navrhnout projekty jako knihu.
- Cíl: Klikací návrh knihy projektů, na počítači i telefonu.
- Rodič: žádný.
- Vazby: žádné.
- Rozsah: Jen návrh v Artifacts, nahradí seznam projektů v prototypu.
- Závislosti: žádné.
- Riziko: Listování zdrží cestu k projektu a k poptávce.
- Hotovo když: Bob návrh schválí.
- Ověření:
  - Plán: Průchod myší, prstem a klávesnicí.
  - Výsledek:
- Stav: blokovano
- Poznámky: Čeká na Bobovy vzory, nebo na pokyn navrhnout ji bez nich.

### T-012H

- Název: Rozhodnout otevřené otázky nabídky.
- Cíl: Ceník, web a požadavky říkají totéž.
- Rodič: žádný.
- Vazby: D-011.
- Rozsah: Bob rozhodne: přesný obsah kontroly webu a systému, jestli z ceníku zmizí reklama a oborové balíčky, jestli reklama a plán RŮST zůstanou za staré ceny, jestli zůstanou stránky pro jednotlivé obory (FR-006), jestli se platí záloha a jaká (podmínky na webu se liší od ceníku), která služba zajistí výběr času hovoru, podmínky slevy 5 % pod lupou a orientační termín v konfigurátoru.
- Závislosti: žádné.
- Riziko: Kalkulačka v2 se naprogramuje podle ceníku, který se pak změní.
- Hotovo když: Každý bod má rozhodnutí v ceníku, `docs/DECISIONS.md` nebo `docs/REQUIREMENTS.md`.
- Ověření:
  - Plán: Porovnání ceníku, požadavků a obchodních podmínek.
  - Výsledek:
- Stav: nezahajeno

### T-013

- Název: Zapsat schválený vzhled do specu.
- Cíl: `docs/specs/vzhled.md` popisuje barvy, písma, rozměry, tlačítka a pohyb tak, aby podle něj šlo programovat.
- Rodič: žádný.
- Vazby: D-010.
- Rozsah: Nový spec, řádek v `docs/ARCHITECTURE.md` a sladění `docs/design-brief.md`. Kód je mimo úkol.
- Závislosti: T-009H.
- Riziko: Implementace se od schváleného návrhu odchýlí.
- Hotovo když: Hodnoty ve specu odpovídají schválenému prototypu.
- Ověření:
  - Plán: Porovnání hodnot s prototypem.
  - Výsledek:
- Stav: nezahajeno

### T-014

- Název: Navrhnout ukládání grafiky v Supabase.
- Cíl: Makety, náhledy projektů a další grafika mají jedno místo mimo repo.
- Rodič: žádný.
- Vazby: D-019.
- Rozsah: Návrh přes `/design`: úložiště, práva, názvy souborů, velikosti a záloha. Živá databáze se nemění bez schváleného návrhu.
- Závislosti: žádné.
- Riziko: Živý web používá stejný Supabase projekt a chybné nastavení ho rozbije.
- Hotovo když: Bob schválí návrh.
- Ověření:
  - Plán: Kontrola návrhu proti živému webu.
  - Výsledek:
- Stav: nezahajeno

### T-015H

- Název: Zkontrolovat právní texty.
- Cíl: Obchodní podmínky, ochrana osobních údajů a cookies odpovídají tomu, co web dělá.
- Rodič: žádný.
- Vazby: žádné.
- Rozsah: Bob projde texty: záloha, sleva pod lupou, vouchery, mazání poptávek po 3 letech, služby, kterým se předávají údaje.
- Závislosti: T-012H.
- Riziko: Web slibuje něco, co Bob nedělá.
- Hotovo když: Bob texty schválí.
- Ověření:
  - Plán: Porovnání textů s chováním webu.
  - Výsledek:
- Stav: nezahajeno

### T-016

- Název: Připravit doménu a přesměrování.
- Cíl: Všechny dnešní adresy po spuštění fungují.
- Rodič: žádný.
- Vazby: žádné.
- Rozsah: Doména, HTTPS, varianta s www, přesměrování `/projekty` a dalších starých adres, stránka 404.
- Závislosti: T-009H.
- Riziko: Odkazy z e-mailů a vyhledávačů povedou na chybu.
- Hotovo když: Každá adresa z dnešní sitemapy vrátí stránku nebo přesměrování.
- Ověření:
  - Plán: Projít seznam starých adres.
  - Výsledek:
- Stav: blokovano
- Poznámky: Čeká na nový web.

### T-017

- Název: Připravit SEO, lokální SEO a indexaci.
- Cíl: Vyhledávače najdou nové stránky a firmu.
- Rodič: žádný.
- Vazby: AC-005.1, AC-006.1.
- Rozsah: Titulky, popisky, strukturovaná data, sitemap, robots, obrázek pro sdílení, Search Console a firemní profily se shodnými údaji.
- Závislosti: T-009H.
- Riziko: Web po spuštění spadne ve vyhledávání.
- Hotovo když: Kritéria z `Vazby` jsou ověřená a sitemapa je odeslaná.
- Ověření:
  - Plán: Kontrola strukturovaných dat a Search Console.
  - Výsledek:
- Stav: blokovano
- Poznámky: Čeká na nový web.

### T-018

- Název: Připravit měření a hlídání dostupnosti.
- Cíl: Bob vidí návštěvnost a do pár minut ví o výpadku.
- Rodič: žádný.
- Vazby: žádné.
- Rozsah: Analytika až po souhlasu, měření odeslaných poptávek, hlídání dostupnosti s upozorněním.
- Závislosti: T-009H.
- Riziko: Web nebo formulář přestane fungovat a nikdo to nezjistí.
- Hotovo když: Bez souhlasu se nic neměří a zkušební výpadek pošle upozornění.
- Ověření:
  - Plán: Síťové požadavky před souhlasem a zkušební výpadek.
  - Výsledek:
- Stav: blokovano
- Poznámky: Čeká na nový web.

### T-019

- Název: Otestovat web před spuštěním.
- Cíl: Web funguje na skutečných zařízeních.
- Rodič: žádný.
- Vazby: AC-002.1 až AC-002.4, AC-003.1, AC-004.4, AC-004.5, AC-009.1 až AC-009.3, NFR-001.
- Rozsah: Formuláře a e-maily, ceny proti ceníku, telefony a prohlížeče, klávesnice, omezený pohyb, rychlost.
- Závislosti: T-002, T-016, T-017, T-018, T-021.
- Riziko: Chyba se ukáže až zákazníkovi.
- Hotovo když: Kritéria z `Vazby` jsou ověřená.
- Ověření:
  - Plán: Průchod na iPhonu, Androidu, Chromu, Safari a Firefoxu, tři měření Lighthouse.
  - Výsledek:
- Stav: nezahajeno

### T-020

- Název: Spustit web a předat provoz.
- Cíl: Nový web je živý a Bob ví, jak ho spravovat.
- Rodič: žádný.
- Vazby: D-003, D-013.
- Rozsah: Sloučení do `main` po Bobově souhlasu, kontrola po nasazení, cesta zpět na starou verzi, zálohy, seznam přístupů bez hesel, zveřejnění příspěvků.
- Závislosti: T-015H, T-019.
- Riziko: Spuštění rozbije příjem poptávek.
- Hotovo když: Zkušební poptávka na živém webu dorazí a Bob má postup správy.
- Ověření:
  - Plán: Kontrola živého webu hned a po dni.
  - Výsledek:
- Stav: nezahajeno

### T-021

- Název: Zkontrolovat, že web všude vyká.
- Cíl: Žádný text na webu ani v e-mailech návštěvníkovi netyká.
- Rodič: žádný.
- Vazby: žádné.
- Rozsah: Texty stránek, tlačítka, nápovědy v polích, chybová a potvrzovací hlášení, okna, cookies, e-maily zákazníkovi, popisky pro čtečku, metadata a texty z nastavení webu v Supabase. Dnešní web tyká třeba v kalkulačce, kontaktním formuláři, potvrzení po odeslání, chybách ze serveru a v textu akce. Mimo úkol jsou citace klientů.
- Závislosti: T-002.
- Riziko: Tykání zůstane v hlášení, které se ukáže jen při chybě.
- Hotovo když: Kontrola nenajde žádné tykání a opravené texty jsou na webu vidět.
- Ověření:
  - Plán: Hledání tvarů tykání v kódu a v nastavení webu, potom ruční průchod stránek, formulářů, chybových stavů a zkušebního e-mailu.
  - Výsledek:
- Stav: nezahajeno
- Poznámky: Dělá se s novými texty, nejpozději před T-019.

### T-022

- Název: Dotáhnout prototyp podle připomínek z 26. 12.
- Cíl: Prototyp má animace hero, telefon na úrovni počítače, darování voucheru, Lupu na web a ilustrace.
- Rodič: žádný.
- Vazby: D-023, D-025 až D-028, D-030, D-031.
- Rozsah: Jen návrh v Artifacts.
- Závislosti: T-008, T-010.
- Riziko: Příliš mnoho pohybu zdrží čtení.
- Hotovo když: Bob návrh schválí.
- Ověření:
  - Plán: Snímky průběhu na 390 a 1440 px, průchod formulářů.
  - Výsledek: snímky v Chrome 2026-12-26: 15 hero sekcí na mobilu i desktopu, 17 stránek projektů, všech 5 zavření oken, obě volby cookies, kalkulačka nemaže údaje, nic nepřetéká do strany. Omezený pohyb ověřen na 6 stránkách. Druhé kolo tentýž den: 12 služeb vede na 12 stránek, chyby ve formuláři mizí při psaní, zavření menu a obtahování polí ověřené na snímcích. Třetí kolo: okno hovoru od výběru času po potvrzení, animace O mně i po návratu na sekci, předvyplnění a košík. Čtvrté kolo: původní ceny, čáry u projektů a O mně se nakreslí jednou, hover na detailu projektu, otáčení voucheru, postup u voucheru a okénko s Lupou. Neproběhla kontrola na skutečném telefonu.
- Stav: dokonceno
- Poznámky: Schválil Bob 2026-12-26 (T-009H).

### T-023

- Název: Navrhnout Instagram studia, osobní Instagram a LinkedIn.
- Cíl: Profily, příspěvky, story, výběry a texty jsou připravené ke zkopírování.
- Rodič: žádný.
- Vazby: D-013, D-024, D-029.
- Rozsah: Jen podklady v Artifacts. Zveřejnění dělá Bob.
- Závislosti: T-007.
- Riziko: Příspěvky vyjdou dřív než nový web.
- Hotovo když: Bob podklady schválí.
- Ověření:
  - Plán: Kontrola rozměrů, cen a textů.
  - Výsledek: podklady hotové 2026-12-26 včetně 4 reels v MP4 (1080 × 1920), ceny podle ceníku. Volnost jména profilu není ověřená.
- Stav: blokovano
- Poznámky: Vzhled webu je schválený, podklady na sítě Bob potvrdí zvlášť.

### T-024H

- Název: Založit pracovní Instagram a uklidit osobní.
- Cíl: Studio má profil a na osobním zůstal jen odkaz.
- Rodič: žádný.
- Vazby: D-013, D-024.
- Rozsah: Založení profilu, nahrání podkladů z T-023, archivace pracovních příspěvků na osobním profilu, úprava LinkedInu.
- Závislosti: T-020, T-023.
- Riziko: Jméno profilu bude obsazené.
- Hotovo když: Profily odpovídají podkladům a odkaz je na webu.
- Ověření:
  - Plán: Kontrola profilů a odkazu v patičce.
  - Výsledek:
- Stav: nezahajeno
- Poznámky: Zveřejnit až po spuštění nového webu.

### T-025

- Název: Navrhnout, jak Lupa na web zkontroluje cizí stránku.
- Cíl: Je schválené, čím se 8 kontrol měří, kolik to stojí a jak je služba chráněná.
- Rodič: žádný.
- Vazby: AC-025.1, AC-025.2, AC-025.3.
- Rozsah: Návrh přes `/design`: zdroj měření rychlosti, limity, ochrana před zneužitím, co se ukládá. Programování je mimo úkol.
- Závislosti: T-009H.
- Riziko: Cizí server přes Lupu zaútočí na vnitřní síť, nebo měření trvá příliš dlouho.
- Hotovo když: Návrh je schválený a zapsaný ve specu.
- Ověření:
  - Plán: Kritika návrhu a zkouška měření na několika webech.
  - Výsledek: kritika návrhu 2026-12-26 zapracovaná. Zkouška měření neproběhla, Google volání bez klíče odmítl, proto je v T-034.
- Stav: dokonceno
- Poznámky: Schválil Bob 2026-12-26. Programování je v T-028.

### T-026

- Název: Odstranit pozadí z mockupů.
- Cíl: Mockupy projektů leží přímo na barvě stránky, bez vlastního obdélníku.
- Rodič: žádný.
- Vazby: žádné.
- Rozsah: Obrázky projektů v prototypu i na webu, na světlé i tmavé stránce. Fotky, kde je pozadí součástí scény (například notebook na gauči), rozhodne Bob.
- Závislosti: žádné.
- Riziko: Kolem zařízení zůstane viditelný okraj nebo zmizí stín.
- Hotovo když: Žádný mockup nemá viditelné pozadí.
- Ověření:
  - Plán: Snímky seznamu projektů, detailu a náhledů na 390 a 1440 px.
  - Výsledek:
- Stav: nezahajeno
- Poznámky: Zadal Bob 2026-12-26.

### T-027H

- Název: Doplnit chybějící ukázky prací.
- Cíl: Položky ceníku mají ukázku skutečné práce, když existuje.
- Rodič: žádný.
- Vazby: žádné.
- Rozsah: Bob dodá ukázky k položkám, které v ceníku žádnou nemají. Grafika: celá značka, vizitky, tištěný ceník, QR stojánek. Weby a funkce: rezervace termínů, další jazyk, denní menu, newsletter, lokální SEO, automat na recenze.
- Závislosti: žádné.
- Riziko: Vznikne vymyšlená reference. Položka bez skutečné ukázky zůstane bez náhledu.
- Hotovo když: U každé položky je ukázka, nebo je potvrzené, že žádná není.
- Ověření:
  - Plán: Průchod ceníku na mobilu a desktopu.
  - Výsledek:
- Stav: nezahajeno
- Poznámky: Zadal Bob 2026-12-26.