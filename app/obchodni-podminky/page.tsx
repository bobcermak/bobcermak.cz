import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/metadata";
import DrawnLink from "@/components/buttons/DrawnLink";
import LegalPage from "@/components/layout/legal/LegalPage";
import { formatCzk } from "@/lib/formatCzk";
import { CONTACT_EMAIL, CONTACT_PHONE, CONTACT_PHONE_HREF } from "@/types/contact";
import { ARES_URL, BUSINESS_ADDRESS, BUSINESS_ICO, BUSINESS_NAME, BUSINESS_REGISTRY } from "@/types/legal";
import { YEARLY } from "@/types/pricing";

export const metadata: Metadata = pageMetadata({
  title: "Obchodní podmínky",
  description: "Jak probíhá spolupráce, co znamená cena z kalkulačky a co platí u zakázek.",
  path: "/obchodni-podminky",
});
const TermsPage = () => (
  <LegalPage title="Obchodní podmínky" updated="2. 1. 2027" path="/obchodni-podminky">
    <p>
      Tenhle text popisuje, jak u mě probíhá spolupráce. Nenahrazuje smlouvu. Tu na každou
      zakázku uzavíráme zvlášť a má přednost před tím, co je tady.
    </p>
    <h2>Kdo je dodavatel</h2>
    <p>
      {BUSINESS_NAME}, IČO{" "}
      <DrawnLink href={ARES_URL}>{BUSINESS_ICO}</DrawnLink>, se sídlem {BUSINESS_ADDRESS}. {BUSINESS_REGISTRY}.
      Kontakt <DrawnLink href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</DrawnLink>, telefon{" "}
      <DrawnLink href={CONTACT_PHONE_HREF}>{CONTACT_PHONE}</DrawnLink>.
    </p>
    <p>
      <strong>Nejsem plátce DPH.</strong> Všechny ceny, které ode mě dostanete, jsou konečné a
      DPH se k nim nepřipočítává.
    </p>
    <h2>Cena z kalkulačky je orientační</h2>
    <p>
      Částka, kterou vám kalkulačka spočítá, je odhad. Není to nabídka ani závazek. Slouží k tomu,
      abyste věděli, v jakém řádu se projekt pohybuje. Závaznou cenu dostanete až po tom, co si
      projdeme zadání.
    </p>
    <h2>Jak spolupráce běží</h2>
    <ul>
      <li>Napíšete přes formulář nebo na e-mail. Ozvu se do 24 hodin.</li>
      <li>Probereme zadání, rozsah a termín. Nezávazně.</li>
      <li>Pošlu nabídku s pevnou cenou a odhadem termínu.</li>
      <li>Po odsouhlasení se pustím do práce a průběžně vám ukazuju, jak to roste.</li>
      <li>Předání, vaše připomínky, nasazení.</li>
    </ul>
    <h2>Poptávka nic nezavazuje</h2>
    <p>
      Odesláním formuláře si nic neobjednáváte a k ničemu se nezavazujete. Závazek vzniká teprve
      odsouhlasením konkrétní nabídky.
    </p>
    <h2>Změny v zadání</h2>
    <p>
      Když se v průběhu rozsah rozšíří nad rámec odsouhlasené nabídky, domluvíme se na ceně a
      termínu dřív, než na tom začnu dělat. Nikdy nic nepřifakturuju bez předchozí domluvy.
    </p>
    <h2>Placení a záloha</h2>
    <p>
      Ceny jsou konečné, nejsem plátce DPH. Faktury jsou splatné do dvou týdnů od vystavení. Jestli
      se platí záloha a jak velká, se domlouváme u každé zakázky zvlášť. U malých projektů
      obvykle žádná není, u větších se na ní dohodneme předem a vždycky ji máte v nabídce,
      kterou odsouhlasíte. Nikdy vás nepřekvapí až na faktuře.
    </p>
    <h2>Práva ke kódu</h2>
    <p>
      Rozsah práv ke kódu se liší projekt od projektu, takže ho tady natvrdo nestanovuju.
      Domlouváme se na něm vždycky u konkrétní zakázky a to, na čem se domluvíme, je součástí
      nabídky a smlouvy. Než cokoliv odsouhlasíte, budete přesně vědět, co dostáváte.
    </p>
    <h2>Provoz a údržba</h2>
    <p>
      Roční správa je součástí každého webu, není to volitelný doplněk. Stojí{" "}
      {formatCzk(YEARLY.web)} Kč/rok, u webu s funkcí systému {formatCzk(YEARLY.system)} Kč/rok, běží od předání a obsahuje hosting, e-mailovou doménu,
      opravy a aktualizace. V jednorázové ceně z kalkulačky není, kalkulačka ji ukazuje zvlášť. Fakturuje se rok dopředu.
      U předplatného je správa už v měsíční ceně, u aplikace její cena záleží na rozsahu.
    </p>
    <p>
      Když platba za další rok nedorazí, ozvu se vám a upozorním na to. Od té výzvy máte 14 dnů na
      doplacení. Teprve když ani potom platba nedorazí a nedomluvíme se jinak, web přestane běžet.
      Nikdy nic nevypínám bez předchozího upozornění.
    </p>
    <p>
      Po vypnutí držím zálohu dat 12 měsíců pro případ, že se domluvíme na obnovení. Pak ji smažu.
      Export dat vám na vyžádání pošlu kdykoliv.
    </p>
    <p>
      Placené služby třetích stran nad rámec toho (platební brána, externí API, placené licence)
      jdou na účet klienta, pokud se nedomluvíme jinak. Vždycky vám dopředu řeknu, co to bude
      obnášet.
    </p>
    <h2>Reklamace</h2>
    <p>
      Když po předání narazíte na chybu proti odsouhlasenému zadání, opravím ji zdarma. Napište
      na <DrawnLink href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</DrawnLink> a ozvu se do 24 hodin.
    </p>
    <h2>Spory a dozor</h2>
    <p>
      Kdyby se něco nepovedlo vyřešit domluvou a jste spotřebitel, můžete se obrátit na
      mimosoudní řešení sporů u{" "}
      <DrawnLink href="https://adr.coi.cz">České obchodní inspekce</DrawnLink>
      , Gorazdova 1969/24, 120 00 Praha 2.
    </p>
    <p>
      Dozor nad mým podnikáním vykonává živnostenský úřad Magistrátu města Liberce, nad
      dodržováním práv spotřebitelů Česká obchodní inspekce a nad ochranou osobních údajů Úřad
      pro ochranu osobních údajů.
    </p>
  </LegalPage>
);
export default TermsPage;