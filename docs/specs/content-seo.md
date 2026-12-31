# Obsah a SEO

Pokrývá stránky, zdroj jejich obsahu a výstupy pro vyhledávače. Texty měněné v databázi popisuje [site-settings.md](site-settings.md).

Stav: platí. Vazby: T-025.
Kód: `app/`, `types/`, `lib/seo/`, `lib/projects.ts`. Požadavky: FR-004 až FR-007, FR-013, FR-014 (zatím nesplněné).

## Jak funguje

| Adresa | Obsah |
|---|---|
| `/` | [hero s lupou a 12 službami](#hero) a [sekce níže](#homepage) |
| `/projekty` | všechny projekty s filtry a detailem v okně, aktivita z GitHubu |
| `/cookies`, `/obchodni-podminky`, `/zasady-ochrany-osobnich-udaju` | právní texty |

Stránky se obnovují nejdřív po 5 minutách, protože layout čte nastavení webu s touto platností.

Texty jsou v `types/` a v komponentách. Projekty jsou na dvou místech: ty na homepage v `types/projects.ts`, všechny v `types/projectCatalog.ts`. Sloučí je T-033.

Neznámá adresa ukáže „Tady nic není“ (`app/not-found.tsx`). Když stránka spadne, `app/error.tsx` ukáže tlačítko na nový pokus, telefon a e-mail. Chybu v samotném layoutu nezachytí.

Každá podstránka kromě 404 volá `pageMetadata()`, protože jinak by zdědila adresu a název homepage pro sdílení. Novou stránku je potřeba přidat do `SITE_ROUTES` v `types/site.ts`, odkud ji bere sitemapa i `llms.txt`.

Strukturovaná data skládá `lib/seo/structuredData.ts`, textovou verzi webu pro AI `lib/seo/markdown.ts`. Ceny v obou jsou z nového ceníku ([pricing.md](pricing.md#ceník-v-kódu-a-výpočet)). Část textů je napsaná přímo v nich a `llms-full.txt` obsahuje i free API, která na webu nejsou.

## Hero

Limetková plocha s nadpisem, nakresleným oknem, větou, dvěma tlačítky a seznamem 12 služeb (`components/layout/hero/`). Další sekce přes ni přejede. Pohyb lupy popisuje [motion.md](motion.md#hero-a-lupa).

- Služby jsou v `types/serviceLinks.ts`. Dokud nemají stránky, vedou všechny na kalkulačku. T-034 tam přepne `SERVICE_PAGES_READY` a povedou na `/sluzby/<slug>`.
- „Nezávazný 20min hovor“ vede na kontakt, domluvení hovoru přidá T-028.
- Nadpis a podmalovaná slova jsou v `components/layout/scene/`, aby je použily i další stránky.
- Texty `heroEyebrow` a `heroAvailable` z nastavení webu nové hero neukazuje.

### Sleva pod lupou

Klepnutí na slevu pod sklem si od serveru vyžádá kód (`POST /api/discount`, [pricing.md](pricing.md#sleva-5-)) a prohlížeč si ho uloží na 30 dní (`lib/discountStore.ts`). Když je úložiště zablokované nebo plné, kód platí do zavření stránky.

- Okno s nálezem se ukáže, až když kód přijde. Když je zrovna otevřené menu nebo jiné okno, počká na jeho zavření. Okno s akcí přes slevu nevyskočí.
- Při výpadku nebo po 10 s bez odpovědi toast řekne, ať to návštěvník zkusí znovu. Kód vydává vlastní adresa a ne server action, protože ty jdou po jedné a zaseknutá by zdržela odeslání formulářů.
- Kdo už slevu má, dostane jen toast.
- Když `DISCOUNT_SECRET` chybí, stránka samolepku ani slevu nevykreslí. Homepage se generuje předem, klíč proto musí být nastavený už při buildu.
- Na slevu dosáhne i klávesnice a čtečka skrytým tlačítkem.
- Okno slibuje, že se sleva započítá v kalkulačce. To splní až T-040, do té doby se web se slevou nesmí nasadit.

## Homepage

Sekce jsou v `components/layout/home/`, texty v `types/homepage.ts`, `needs.ts`, `questions.ts`, `reviews.ts` a `caseStudy.ts`. Pořadí: hero se seznamem služeb, čtyři obory s velkými názvy a čísla, vybrané projekty s recenzemi, vlastní a soutěžní projekty, výběr Začínám / Rostu / Zrychluji s cenou, tři přínosy, jak to půjde, případová studie, pozvánka k Lupě, kolik to stojí, kalkulačka, vouchery, časté otázky, Jsem Bob, dotaz.

- Kotvy: `#sluzby`, `#projekty`, `#postup`, `#lupa`, `#ceny`, `#kalkulacka`, `#voucher`, `#otazky`, `#bob`, `#kontakt`. Starší `#napis-mi` vede na dotaz.
- Na počítači jde obrázek projektu za myší nebo se ukáže u řádku vybraného klávesnicí. Na telefonu je u každého řádku.
- Vybrané projekty a „Celý příběh“ vedou na `/projekty`, na stránku projektu je přepne T-033.
- Pozvánka k Lupě přenese zadanou adresu na `/lupa` přes paměť karty (`bc-lupa-v1`), ne v odkazu. Vouchery vedou na `/vouchery` a `/vouchery/darovat`. Sekce jsou vidět, i když tyhle stránky zatím nejsou (D-065).
- Tlačítko videa je jen u recenze, která video má. Výjimka je ukázková případová studie mimo živý web: tlačítko tam je podle návrhu a po kliknutí řekne, že video ještě není. Video se načte až po kliknutí.
- Otázky a ceny se rozbalují po jedné. Bez JavaScriptu, nebo když se skript do 5 s nenačte, jsou rozbalené všechny.
- Kalkulačka a dotaz mají do T-040 a T-027 starý vzhled. Stará kalkulačka ukazuje staré ceny, které nesedí se sekcí nad ní, a tyká. Web se s ní nesmí nasadit.

### Odkaz s předvolbou

Ceny v sekcích se počítají z `types/pricing.ts` (`lib/needs.ts`). Volba v „Kolik to stojí“ a tlačítka s cenou vedou na `/?chci=<volba>&polozky=<id,id>#kalkulacka`. `chci` je `byt-videt`, `system`, `prodavat`, `aplikace`, `znacka`, `zlepsit-web`, `ai` nebo `kontrola`. `polozky` jsou ID z [ceníku](pricing.md#ceník-v-kódu-a-výpočet) včetně balíčku `start`, `byznys` nebo `app`.

Předvolbu zatím nikdo nečte, umí ji až nová kalkulačka (T-040). Ta ji přečte v prohlížeči, aby stránka zůstala předem vygenerovaná, a neznámé hodnoty vynechá.

## Ukázková data

- Recenze, citát, video, čísla a výsledky, které Bob ještě nedodal, mají v datech příznak `sample: true`. Sekce bez skutečných dat se na živém webu nevykreslí vůbec, včetně nadpisu. Dnes jsou to „5+ let praxe“, recenze u DPF Renovace, celá případová studie a její číslo pod lupou.
- Rozhoduje `lib/sample.ts` na serveru při buildu podle prostředí ([testing.md](testing.md#prostředí)). Klientská komponenta ukázková data nesmí importovat, dostane je jako vlastnost. Jinak by šla na živém webu stáhnout ve skriptu.
- Mimo živý web je každý ukázkový údaj označený jen v kódu atributem `data-sample`. Viditelný popisek nemá ([D-066](../DECISIONS.md)).
- `tests/production/pages.spec.ts` projde stránky buildu pro živý web a selže, když najde tento atribut, `[DOPLNIT]` nebo ukázkový text. Ukázkové texty hledá i ve skriptech.

## Značka

Tvar značky, jméno a barva jsou na jednom místě v `types/brand.ts`. Vzhled popisuje [vzhled.md](vzhled.md#kurzor-logo-a-navigace). Značka je na těchto místech:

- `components/layout/header/Logo.tsx` v hlavičce a v menu, `components/layout/footer/FooterMark.tsx` v patičce
- `public/images/brand/` má faviconu (`icon.svg`, `icon-96.png` pro Google, k tomu `public/favicon.ico` se 16, 32 a 48 px), ikony pro Android (`icon-192.png`, `icon-512.png` a `icon-maskable-512.png`, vypisuje je `app/manifest.ts`) a ikonu pro iPhone (`apple-touch-icon.png`, 180 × 180 px na bílé, protože iPhone průhledné místo vyplní černou). Soubory ke stažení a do grafik jsou `znak-*.svg` a `logo-*.svg` (se jménem) v černé, bílé a limetkové, text je převedený na křivky, totéž v PNG je ve složce `png/`. Limetková patří jen na tmavý podklad
- `public/email/logo.png` je v e-mailech přes `components/emails/EmailLogo.tsx`, nové e-maily mají logo v obrázku hlavičky
- `app/opengraph-image.tsx` logo zatím nemá (T-052)

Že se staré logo nevrátí, hlídá `tests/unit/brand.test.ts`.

## Chyby a výpadky

Aktivita z GitHubu se obnovuje po 30 minutách. Bez `GITHUB_TOKEN` nebo při chybě se použije poslední uložená verze ze Supabase.

## Stránky nového webu (návrh)

Vzhled a texty určuje [prototyp](vzhled.md), tady je, co stránka je, odkud bere obsah a co se smaže. Všechny stránky se generují předem.

| Adresa | Obsah | Předloha |
|---|---|---|
| `/` | [hotová](#homepage) | `homepage.html` |
| `/projekty` | přehled všech projektů s filtry | `projekty.html` |
| `/projekty/[slug]` | stránka projektu v jeho barvách a písmu (D-058) | `projekt.html` |
| `/sluzby/[slug]` | 12 služeb | `sluzba.html` |
| `/cenik` | celý ceník | `cenik.html` |
| `/vouchery`, `/vouchery/darovat` | konfigurátor a prodej, popisuje [vouchers.md](vouchers.md) | `konfigurator-voucheru.html` |
| `/cookies`, `/obchodni-podminky`, `/zasady-ochrany-osobnich-udaju` | právní texty | `cookies.html`, `podminky.html`, `soukromi.html` |

`/lupa` popisuje [web-check.md](web-check.md). Adresa `/sluzby` přesměruje na `/#sluzby`. Neznámý projekt nebo služba vrátí 404.

Když stránka spadne, rozepsaný dotaz (T-027) a výběr v kalkulačce (T-040) zůstanou.

### Projekty (návrh)

- Jeden zdroj `types/projects.ts` podle `spolecne/projekty.js`: název, popis, rok, druh, barvy, písmo, obrázky, body, výsledek, odkazy a pořadí na homepage. Nahradí `types/projectCatalog.ts` a dnešní `types/projects.ts`.
- Písma projektů se nahrávají přes `next/font` bez přednačtení, takže se stáhnou jen ta, která jsou na stránce. V přehledu se písmo karty použije, až když se karta blíží na obrazovku.
- Text na barvách projektu má kontrast aspoň 4,5 : 1, hlídá to test nad daty.
- Aktivita z GitHubu končí (D-006). Funkce a tabulka v databázi zůstanou, dokud běží starý web.

### Služby (návrh)

Adresy: `weby`, `e-shopy`, `systemy`, `aplikace`, `ai`, `ai-chatboti`, `zakaznicke-ucty`, `darkove-vouchery`, `loga-a-znacky`, `grafika`, `kontrola`, `sprava-a-pece`. Texty jsou v `types/services.ts`, cena se vždy počítá z `types/pricing.ts` výběrem položek, který jde i do odkazu na kalkulačku. Stejná cena se tak ukáže na obou místech.

- „Zeptat se“ vede na `/?sluzba=<slug>#kontakt` a dotaz začne názvem služby. Rozepsaný dotaz se nepřepíše, služba se připíše před něj.
- Správa a péče nemá kalkulačku, její hlavní tlačítko je dotaz. Kontrola má tlačítko „Chci kontrolu“ (FR-021).

### Ceník (návrh)

- Názvy, ceny a příznak „od“ jsou jen v `types/pricing.ts`. Popisy, skupiny a ukázkové projekty jsou v `types/priceList.ts`, které na položky odkazuje přes ID a žádnou cenu neobsahuje.
- Položky, které jsou jen v ceníku a kalkulačka je nenabízí (profil na Googlu samostatně, překlad s korekturou), dostanou ID v `types/pricing.ts` s příznakem, že nejdou vybrat. Výpočet je odmítne.
- Ceník ukazuje i oborové balíčky z `DEALS` s úsporou, v prototypu chybí a FR-005 je chce.
- Test hlídá, že na stránce je každá položka ceníku a že v textech není žádná částka napsaná ručně.

### Právní stránky (návrh)

Texty se převezmou z prototypu. Částky, telefon, e-mail a údaje o podnikateli berou z `types/pricing.ts`, `types/contact.ts` a `types/legal.ts`. Každá stránka má shrnutí, řadu odkazů a obsah bez bočního panelu (D-026). Na stránce cookies je tlačítko „Změnit souhlas“ a seznam všeho, co si web v prohlížeči ukládá. Texty zkontroluje Bob v T-050H.

Co si web ukládá v prohlížeči: souhlas s cookies, rozepsaný dotaz (7 dní), kód slevy (30 dní) a do zavření karty výběr v kalkulačce, vyplněné jméno, e-mail a telefon, předvolba, adresa pro Lupu a zavřená okna.

### Metadata nových stránek (návrh)

Stránky projektů a služeb se do sitemapy přidají z dat. Strukturovaná data a obrázky pro sdílení řeší T-052.

## Převod prototypu

Platí pro všechny nové stránky (D-057, D-063).

- Stránky jsou serverové komponenty. V prohlížeči běží jen části, které reagují na návštěvníka.
- Vzhled se píše třídami Tailwindu. Barvy, písma, rohy, křivky a animace jsou tokeny v `@theme` v `app/globals.css`, v CSS jsou jen `@keyframes`, varianty a základ stránky. CSS Modules se nepoužívají.
- Vlastní varianty: `over-lime:` a `over-dark:` podle `data-surface` plochy, `link-hover:` pro prvek uvnitř odkazu pod myší nebo prstem, `short:` pro nízké okno. Hranice `mid` je 901 px a `wide` 1101 px.
- Dlouhý seznam tříd je v pojmenované konstantě nad komponentou. Co hýbe GSAP přes `transform`, nemá v klidu třídy `translate-*`, `scale-*` ani `rotate-*`, ale `transform-[…]`.
- Animace jsou samostatné funkce v `lib/motion/`, dostanou prvek a vrátí úklid. Komponenta je spustí přes `useGSAP`, Web Animations přes `useEffect`. Co prototyp dělá přes `element.animate`, se převezme se stejnými časy a křivkami (D-064). Kód prototypu se nevkládá jako hotový skript a nehledá prvky po celé stránce.
- Obsah je v HTML od začátku a viditelný i bez JavaScriptu. Skrýt ho smí až animace, která ho hned odkryje.
- Text od návštěvníka se nikdy nevkládá jako HTML. Prototyp to na několika místech dělá.
- Každý úkol smaže starý kód, který nahradil, včetně balíčků, které po něm nikdo nepoužívá (`embla-carousel-react`, `react-day-picker`, `@phosphor-icons/react`).
- Hotová část se porovná se snímky prototypu na 390, 768 a 1440 px.