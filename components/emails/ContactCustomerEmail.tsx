import type { FC } from "react";
import { Img } from "@react-email/components";
import ActionButton from "./mail/ActionButton";
import Band from "./mail/Band";
import CustomerSignature from "./mail/CustomerSignature";
import MailLayout from "./mail/MailLayout";
import MailText from "./mail/MailText";
import NoticeBox from "./mail/NoticeBox";
import SectionTitle from "./mail/SectionTitle";
import TextImage from "./mail/TextImage";
import VisitorText from "./mail/VisitorText";
import type { TextImageName } from "./mail/textImages";
import { assetUrl, SITE_URL, WHITE } from "./mail/theme";
import { REPLY_WITHIN_HOURS } from "@/types/lead";

type ContactCustomerEmailProps = {
  subject: string;
  message: string;
  promo?: { label: string; note: string };
};
const nowrap = <span style={{ whiteSpace: "nowrap" }}>e-mail</span>;
const POINTS: { icon: string; title: TextImageName; text: string }[] = [
  { icon: "i-lupa.png", title: "v-prectu", text: "A když něco nebude jasné, doptám se." },
  { icon: "i-cena.png", title: "v-cena", text: "Nic nezačnu dělat bez vašeho souhlasu." },
];
const ContactCustomerEmail: FC<ContactCustomerEmailProps> = ({ subject, message, promo }) => (
  <MailLayout subject={subject} preview="Kopii vašeho dotazu máte uvnitř." image="h-dotaz.png" headline="Dotaz dorazil." dark>
    <Band tone="ink" padding="0 36px 34px">
      <MailText size={19} bold={600} color={WHITE} margin="0" lineHeight={1.5}>
        Dobrý den, váš dotaz mám. Do {REPLY_WITHIN_HOURS} hodin vám na tento {nowrap} osobně odpovím.
      </MailText>
    </Band>
    <Band padding="30px 36px 0">
      <NoticeBox label="Vaše zpráva" large>
        <VisitorText text={message} />
      </NoticeBox>
    </Band>
    {promo && (
      <Band padding="28px 36px 0">
        <NoticeBox label={promo.label}>
          {promo.note}
        </NoticeBox>
      </Band>
    )}
    <Band padding="30px 36px 10px">
      <table role="presentation" className="rows" width="100%" cellPadding="0" cellSpacing="0" border={0}>
        <tbody>
          {POINTS.map(({ icon, title, text }) => (
            <tr key={title}>
              <td width="76" valign="top" style={{ paddingBottom: "20px" }}>
                <Img src={assetUrl(icon)} width="56" height="56" alt="" style={{ display: "block", border: 0 }} />
              </td>
              <td valign="top" style={{ paddingBottom: "20px" }}>
                <TextImage name={title} size={18} adaptive margin="0 0 3px" />
                <MailText size={16} adaptive margin="0">
                  {text}
                </MailText>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Band>
    <Band padding="10px 36px 32px">
      <SectionTitle name="n-spocitejte" adaptive margin="0 0 4px" />
      <MailText adaptive margin="0 0 18px">
        Kalkulačka ji ukáže hned. Dotaz můžete doplnit odpovědí na tento {nowrap}.
      </MailText>
      <ActionButton href={`${SITE_URL}/cenik`} label="b-spocitat-2" />
    </Band>
    <CustomerSignature />
  </MailLayout>
);
export default ContactCustomerEmail;