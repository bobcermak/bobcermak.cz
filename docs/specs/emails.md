# E-maily

Pokrývá vzhled, texty a stavbu e-mailů z webu. Kdy a komu odejdou a co se stane při výpadku, popisuje [inquiries.md](inquiries.md) a [web-check.md](web-check.md), barvy a písma [vzhled.md](vzhled.md).

Stav: platí, kromě e-mailu Lupy (návrh, T-042) a voucherů (návrh, FR-012). Vazby: T-025, T-042.
Kód: `components/emails/`, nové díly v `components/emails/mail/`, `lib/services/resend/`, `public/email/`, `scripts/draw-email-texts.mjs`, `scripts/send-test-emails.mjs`. Požadavky: FR-003, FR-032.

## Vzhled

Předloha je v [prototypu](https://claude.ai/artifact/NVka9489uwN5SaBmn4tJvf) ve složce E-mail, stránka „E-maily z webu“. Vzhled schválil Bob 2026-12-29 (T-017), vychází z I-014 a I-015. Prototyp ukazuje původní světlou verzi, vzhled i obsah určuje tento spec. Liší se i nadpis Lupy, patička Bobových e-mailů, jméno a téma v jeho dotazu a poznámka v kalkulaci.

- E-mail je sloupec široký 600 px z barevných pásů přes celou šířku, každý pás říká jednu věc. Na telefonu vyplní šířku obrazovky, okraje jsou 36 px, na telefonu 20 px.
- Každý e-mail má vlastní hlavičku: obrázek s logem, obřím nadpisem na dva řádky a jednou kresbou. Hlavní údaj a tlačítko jsou hned pod ní.
- E-mail má jeden vzhled, stejný ve světlém i tmavém režimu (D-056). Podklad je neutrální černá `#0a0a0a`, oddělené pásy a rámečky `#1c1c1c`, linky `#3d3d3d`, výrazné plochy limetková `#c6ff1a`. Text je bílý nebo šedý `#bdbdbd`. Bílé pásy ani jiný odstín zelené v e-mailu nejsou. Značková černá `#0b0c0a` má zelený nádech, který po zesvětlení v Gmailu vystoupí, proto na plochách není.
- Na limetkovém pásu a v tlačítkách jsou jen obrázky, protože běžný text by Gmail v tmavém režimu přebarvil na bílou. Ostatní text je na černé. Zpráva zákazníka, akce a upozornění jsou v tmavě šedém rámečku.
- Tlačítko je limetkové, má tři oblé rohy a levý dolní ostrý, šipka je ve vlastním bloku a je to kreslená šipka z tlačítek webu (`components/icons/paths.ts`), ne znak z písma. Hover ani animace e-mail nemá, kromě podpisu.
- Hlavní částka je velký text (56 px, na telefonu 44 px). Částka delší než 10 znaků se zmenší, aby se na 360 px vešla na jeden řádek. Měsíční cena je na vlastním řádku pod jednorázovou, a když jednorázová není, je hlavní částkou ona s dovětkem „měsíčně“.
- E-mail zákazníkovi končí podpisem: `podpis-3.gif` s celou značkou Bob Čermák Studio, telefon, e-mail a tlačítko bobcermak.cz, pod linkou název studia, „Celé Česko i online“, IČO a odkazy na LinkedIn a GitHub (`SOCIAL_LINKS`). E-mail Bobovi má místo něj řádek „Automatická zpráva z bobcermak.cz. Zákazníkovi odpovíte tlačítkem nahoře.“

## Přehled e-mailů

| E-mail | Předmět | Hlavička | Tlačítko | Kód |
|---|---|---|---|---|
| kalkulace zákazníkovi | Vaše kalkulace: BYZNYS, 35 800 Kč | „Vaše cena je tady.“, limetková | Upřesnit zadání, dole Moje projekty | hotovo |
| dotaz zákazníkovi | Dotaz dorazil, odpovím do 24 hodin | „Dotaz dorazil.“, černá | dole Spočítat cenu | hotovo |
| kalkulace Bobovi | Nová kalkulace: BYZNYS, 35 800 Kč | „Nová kalkulace.“, černá | Odpovědět zákazníkovi | hotovo |
| opožděná kalkulace Bobovi | Opožděná kalkulace: BYZNYS, 35 800 Kč, po 24 hodinách i „(možná už dorazilo)“ | stejná jako u nové kalkulace | Odpovědět zákazníkovi | hotovo |
| dotaz Bobovi | Nový dotaz od jan@vasefirma.cz | „Nový dotaz.“, černá | Odpovědět zákazníkovi, u telefonu Zavolat | hotovo |
| výsledek Lupy | Lupa: 6 z 8 na vasefirma.cz | „Výsledek je tady.“, černá | Chci to opravit, dole Objednat kontrolu | T-042 |
| platba voucheru | Zbývá zaplatit voucher, 3 000 Kč | „Skoro hotovo.“, limetková | žádné, QR kód | s návrhem FR-012 |
| doručení voucheru | Váš voucher je tady | „Dárek je tady.“, limetková, voucher pod ní na černém pásu | žádné | s návrhem FR-012 |
| objednávka voucheru Bobovi | Objednávka voucheru 2026001, 3 000 Kč | „Někdo daruje.“, černá | Zaplaceno | s návrhem FR-012 |

- Předmět kalkulace používá název základu a cenu z `summarize`, ne přepsaný text.
- Neuložená kalkulace je e-mail Bobovi s limetkovým rámečkem „Neuložená poptávka“ nad rozpisem. Opožděná má na stejném místě rámeček „Opožděná kalkulace“ s časem odeslání a informací, jestli první e-mail možná už dorazil.
- `summarize` a `summarizeStored` vrací hlavní a měsíční částku zvlášť a u řádků příznak součtu. Rozpis ukáže všechny řádky, všechny součty jsou výraznější. Pod ním je věta, že cena je orientační a Bob není plátce DPH. Se slevou přibude „Sleva 5 % platí jednou na zákazníka.“ Poznámku zákazníka přidá T-029, do té doby se její blok nevykreslí.
- Dotaz zákazníkovi opíše jeho zprávu. Bob v tom svém vidí kontakt, jméno, téma a zprávu. Kdo přišel přes akci, má ji v rámečku s textem z nastavení webu a Bob u něj uvidí, že má na akci nárok, i v předmětu. Ostatním se rámeček neukáže. Výchozí text akce v kódu vyká, text v živé databázi upraví T-049.
- Text od návštěvníka je vždy prostý text se zachovanými řádky, dlouhé slovo nebo adresa se zalomí. Jméno se neoslovuje, e-mail začíná „Dobrý den“.
- U Lupy je číslo výsledku text, protože se mění a kontrol může proběhnout míň než 8. Chyby jsou první a mají obrys s vykřičníkem, splněné body limetkovou fajfku. Kontrola, která neproběhla nebo by se dala zlepšit, má vlastní znak a stav slovy, nakreslí je T-042.
- Upřesnit zadání, Chci to opravit a Odpovědět zákazníkovi otevřou nový e-mail. Adresa se v odkazu kóduje, aby do něj zákazník nepropašoval skrytou kopii ani text.
- Spočítat cenu a Objednat kontrolu vedou na `/cenik`, Moje projekty na `/projekty`. Adresa z odeslaného e-mailu musí fungovat napořád nebo mít přesměrování.
- Kdo nechal v dotazu telefon, e-mail nedostane. Bobovi přijde [varianta s telefonem](#dotaz-s-telefonem).

- Odkaz Zaplaceno musí vést na stránku s potvrzením, ne potvrdit platbu sám. Poštovní ochrana odkazy v e-mailech otevírá předem. Podrobnosti určí návrh FR-012.

## Stavba

- Nové díly jsou v `components/emails/mail/` vedle starých. Staré (`EmailShell`, `EmailLogo`, `emailTheme`, `PriceBreakdown`, `ProcessSteps`) používá ještě `LeadCustomerEmail` a smaže je s ním T-029. Logo v nich už je nové (`logo.png`).
- Rozložení je z tabulek a stylů přímo na prvcích, přes React Email. Styl v hlavičce jen vylepšuje: telefon, Gmail na iPhonu a písma. E-mail musí být čitelný i bez něj.
- Každý pás má barvu pozadí i textu na stejné buňce, aby text nezmizel, když aplikace jednu z nich změní.
- Písma jsou Unbounded a Onest s náhradou Google Sans, Roboto a Arial. Gmail a Outlook vlastní písma nenačtou, proto jsou nadpisy, názvy kroků a popisky tlačítek obrázky (Bob, 2026-12-29). Hlavní i měsíční částka se skládá z obrázků číslic, stejná částka je v rozpisu i textem. Jména, adresy, názvy položek a delší text zůstávají textem a v Gmailu mají náhradní písmo.
- Adresa vypsaná v textu je vlastní odkaz s barvou zapsanou přímo na odkazu i na textu v něm. Zděděnou barvu Gmail přepíše modrou.
- Každý obrázek má rozměry, hlavička i text, který se ukáže místo ní. S vypnutými obrázky zůstane nadpis, cena, text i tlačítka.
- Každá plocha má kromě barvy i přechod ve stejné barvě, ten Gmail v tmavém režimu nepřebarví. Gmail na iPhonu převrací barvu textu, dvojí prolnutí ve `FixedText` ji vrátí zpět. Obrázky do `FixedText` nepatří. Ikony mají průhledné rohy.
- Obrázky textů i černé hlavičky jsou průhledné, jen s tenkým obrysem v barvě pásu. Když Gmail pás přebarví, kolem textu nevznikne rámeček. Nadpisy sekcí mají pod sebou limetkový štětec jako hero, takže jsou čitelné na každém podkladu.
- Popisek tlačítka je v obrázku vystředěný podle výšky velkých písmen, šipka je na střed čtvercového bloku.
- Outlook na počítači nezná odsazení odkazu ani náhradní písmo. Velikost tlačítka proto drží `Button` z React Email a Outlook dostane Arial podmíněným stylem. Rohy ukáže hranaté a z podpisu jen první snímek, to je v pořádku.
- HTML jednoho e-mailu má nejvýš 90 kB, Gmail delší uřízne. Ke každému jde i textová verze.

## Obrázky

Obrázky jsou v `public/email/` a e-mail je načítá z `https://bobcermak.cz/email/` (D-054). Hlavičky jsou PNG 1200 × 480 px, ikony 112 × 112 px, texty mají dvojnásobek zobrazené velikosti: nadpisy sekcí `n-*`, čísla `c-*`, kroky `k-*`, tlačítka `b-*` a znaky částky `p-*`. Na konci jména je číslo verze (`VERSION` ve skriptu), při změně vzhledu se zvýší. Podpis je `podpis-3.gif`, starší `podpis.gif` a `podpis-2.gif` zůstávají kvůli odeslaným e-mailům.

- Texty kreslí `node scripts/draw-email-texts.mjs` (potřebuje Chrome) a zapíše jejich rozměry do `components/emails/mail/textImages.ts`. Existující obrázek přeskočí.
- Soubor, který už v nějakém e-mailu odešel, se nepřepisuje ani nemaže. Změněný obrázek dostane nové jméno.
- Adresu jde změnit přes `EMAIL_ASSETS_URL`. Do spuštění nového webu obrázky na živém webu nejsou, zkušební prostředí (místní vývoj i náhled) a zkušební skript je proto berou z veřejného repa z větve `redesign`, kam se musí nejdřív nahrát. Skript ověří každý soubor z `public/email/`, a když jediný chybí, skončí chybou a nic nepošle.

## Zkouška ve schránkách

Skript `node scripts/send-test-emails.mjs` vykreslí všech šest e-mailů včetně neuložené a opožděné kalkulace, akce a předplatného s pevnými ukázkovými údaji a pošle je přes `sendEmail`. Běží jen mimo živý web, takže předmět má `[ZKOUŠKA]`. Příjemce je `LEAD_TO_EMAIL`, pro každou schránku se nastaví zvlášť. Odesílatel musí být z domény ověřené v Resendu, zkušební adresa Resendu do cizích schránek neposílá.

Zkouší se Gmail na počítači a v telefonu, Seznam a Outlook (web i program pro Windows, pokud je po ruce). U každého se zapíše, jestli e-mail přišel do doručené pošty a prošel SPF, DKIM a DMARC. Po spuštění webu se zkouška zopakuje s obrázky z bobcermak.cz (T-064).

## Chyby a výpadky

| Situace | Co se stane |
|---|---|
| obrázky se nenačtou nebo jsou vypnuté | místo hlavičky je nadpis textem, ostatní obsah zůstává |
| aplikace vyhodí styl z hlavičky | e-mail zůstane 600 px široký a světlý, vše je čitelné |
| Resend odmítne adresu pro odpověď | Bob dostane e-mail bez ní, adresa zákazníka je v textu i v tlačítku |

## Konfigurace

`EMAIL_ASSETS_URL`: nepovinná adresa složky s obrázky, výchozí je na produkci `https://bobcermak.cz/email`, jinde veřejné repo. Na živém webu se nenastavuje.

## Dotaz s telefonem

Jde jen Bobovi a používá stejné díly jako dotaz Bobovi. Předmět je „Nový dotaz od +420 777 123 456“, hlavička stávající „Nový dotaz.“ a tlačítko „Zavolat“.

- Zavolat je odkaz `tel:`. Číslo je i v textu velkým písmem, protože na počítači odkaz nemusí nic otevřít.
- V rámečku je, kdy se zákazníkovi hodí zavolat.
- Nad ním je hotová zpráva zákazníkovi ke zkopírování (Bob 2027-01-01): návrh nejbližšího pracovního dne bez svátků a hodiny podle zvolené doby (`lib/callProposal.ts`). Kopírovací tlačítko v e-mailu nejde, pod textem je odkaz, který zprávu otevře jako SMS. Potvrzení na webu zákazníkovi řekne, že zpráva přijde.

## Žádost o hovor

Jde jen Bobovi. Předmět je „Hovor čt 14. 1. v 17:00, +420 777 123 456“, hlavička „Někdo chce hovor.“, černá s novou kresbou telefonu, tlačítko „Zavolat“ jako u dotazu. Hlavní údaj je den a čas, pod ním věta, že zákazník čeká na potvrzení času, a téma, když ho vyplnil. Hlavičku kreslí `node scripts/draw-call-header.mjs`.

## Platba a objednávka voucheru (návrh)

Předměty a hlavičky určuje [přehled](#přehled-e-mailů), kdy odejdou [vouchers.md](vouchers.md#prodej-voucherů).

- **Platba voucheru:** QR kód, číslo účtu, částka, variabilní symbol a do kdy zaplatit. QR kód je obrázek přiložený v e-mailu, ne odkaz, protože nese údaje jedné objednávky. Údaje jsou i textem.
- **Objednávka Bobovi:** co, za kolik, od koho, komu a tlačítko „Zaplaceno“, které vede na [stránku objednávky](vouchers.md#stránka-objednávky).

## Doručení voucheru (návrh)

- Voucher PDF je v příloze a kód v textu. Faktura PDF jde jen kupujícímu. Když voucher dostane obdarovaný, stojí v e-mailu, od koho je, a vzkaz jako prostý text. Kupující dostane kopii s fakturou.
- Bob dostane kopii s kódem v předmětu, aby ji podle kódu našel v poště, a fakturu.

## Zadání voucheru (návrh)

Přijde Bobovi jako kalkulace s blokem „Zadání voucheru“ a logem v příloze.