import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/metadata";
import DrawnLink from "@/components/buttons/DrawnLink";
import LegalPage from "@/components/layout/legal/LegalPage";
import { CONTACT_EMAIL, CONTACT_PHONE, CONTACT_PHONE_HREF } from "@/types/contact";
import { BUSINESS_ADDRESS, BUSINESS_ICO, BUSINESS_NAME } from "@/types/legal";

export const metadata: Metadata = pageMetadata({
  title: "Zásady ochrany osobních údajů",
  description: "Jaké údaje sbírám přes formuláře na bobcermak.cz, proč je zpracovávám a jak s nimi nakládám.",
  path: "/zasady-ochrany-osobnich-udaju",
});
const PrivacyPage = () => (
  <LegalPage title="Zásady ochrany osobních údajů" updated="2. 1. 2027" path="/zasady-ochrany-osobnich-udaju">
    <p>
      Tenhle web provozuju já, Bohuslav Čermák. Když mi přes formulář napíšete, zpracovávám vaše údaje
      jako správce. Níže je popsané, co se s nimi děje.
    </p>
    <h2>Kdo je správce</h2>
    <p>
      {BUSINESS_NAME}, IČO {BUSINESS_ICO}, se sídlem {BUSINESS_ADDRESS}. Kontakt{" "}
      <DrawnLink href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</DrawnLink>, telefon{" "}
      <DrawnLink href={CONTACT_PHONE_HREF}>{CONTACT_PHONE}</DrawnLink>. Pověřence pro ochranu osobních údajů
      nemám jmenovaného, na všechno odpovídám přímo já.
    </p>
    <h2>Jaké údaje sbírám</h2>
    <ul>
      <li>
        <strong>Kalkulačka ceny:</strong> e-mail, poznámka, pokud ji napíšete, a co jste si
        vybrali i s cenou (typ projektu, rozsah, funkce, doplňky, platba).
      </li>
      <li>
        <strong>Kontaktní formulář:</strong> e-mail, nepovinně jméno, téma a text zprávy.
      </li>
    </ul>
    <p>
      Nad rámec formulářů se měří návštěvnost, ale <strong>jen pokud k tomu dáte souhlas</strong>{" "}
      v liště, která vyskočí při první návštěvě. Měření je anonymní, neváže se na vaše jméno ani
      e-mail a nepoužívá se k profilování ani k reklamě. Podrobnosti a přepínač souhlasu najdete
      na stránce <DrawnLink href="/cookies">Cookies</DrawnLink>.
    </p>
    <h2>Proč je zpracovávám</h2>
    <p>
      Jediný důvod je odpovědět vám na poptávku nebo dotaz a případně se domluvit na spolupráci.
      Právním základem je váš souhlas, který udělujete zaškrtnutím políčka ve formuláři. Souhlas
      můžete kdykoli odvolat e-mailem a údaje pak smažu.
    </p>
    <h2>Komu se dostanou</h2>
    <p>Používám tyto služby, které fungují jako zpracovatelé:</p>
    <ul>
      <li>
        <DrawnLink href="https://supabase.com">Supabase</DrawnLink>,
        databáze, ve které je poptávka uložená. Server ve Frankfurtu (EU).
      </li>
      <li>
        <DrawnLink href="https://resend.com">Resend</DrawnLink>,
        služba, která odesílá potvrzovací e-mail. Server v Irsku (EU).
      </li>
      <li>
        <DrawnLink href="https://clarity.microsoft.com">Microsoft Clarity</DrawnLink>
        , anonymní měření návštěvnosti. Zapne se výhradně s vaším souhlasem, provozuje ho
        Microsoft Ireland Operations Limited a data se mažou po 13 měsících.
      </li>
    </ul>
    <p>Nikomu jinému údaje nepředávám a neprodávám je.</p>
    <h2>Jak dlouho je držím</h2>
    <p>
      Poptávky si nechávám po dobu, kdy může komunikace pokračovat, nejdéle 3 roky od poslední
      zprávy. Pak je mažu. Když si o smazání řeknete dřív, udělám to bez zbytečného odkladu.
    </p>
    <h2>Vaše práva</h2>
    <ul>
      <li>vědět, jaké údaje o vás mám, a dostat jejich kopii</li>
      <li>nechat je opravit nebo smazat</li>
      <li>omezit jejich zpracování nebo proti němu vznést námitku</li>
      <li>odvolat souhlas</li>
      <li>
        podat stížnost u{" "}
        <DrawnLink href="https://uoou.gov.cz">Úřadu pro ochranu osobních údajů</DrawnLink>
        , Pplk. Sochora 27, 170 00 Praha 7
      </li>
    </ul>
    <p>
      Stačí napsat na <DrawnLink href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</DrawnLink>. Ozvu se nejpozději
      do 30 dnů.
    </p>
  </LegalPage>
);
export default PrivacyPage;