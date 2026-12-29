import type { FC } from "react";
import { Img } from "@react-email/components";
import ActionButton from "./mail/ActionButton";
import Band from "./mail/Band";
import CustomerSignature from "./mail/CustomerSignature";
import MailLayout from "./mail/MailLayout";
import MailText from "./mail/MailText";
import PriceHeadline from "./mail/PriceHeadline";
import PriceRows from "./mail/PriceRows";
import TitleImage from "./mail/TitleImage";
import { amountSize, assetUrl, BODY_FONT, HEADING_FONT, INK, LIME, mailtoHref, SITE_URL, WHITE } from "./mail/theme";
import type { CalculationSummary } from "@/lib/calculationSummary";
import { PROCESS_STEPS, REPLY_WITHIN_HOURS } from "@/types/lead";
import { DISCOUNT_PERCENT } from "@/types/pricing";

type CalculationCustomerEmailProps = {
  subject: string;
  summary: CalculationSummary;
  replyTo: string;
  discounted: boolean;
};
const NUMBER_WIDTHS = [19, 29, 29, 29, 28];
const sentence = (text: string) => `${text.charAt(0).toUpperCase()}${text.slice(1)}.`;
const CalculationCustomerEmail: FC<CalculationCustomerEmailProps> = ({ subject, summary, replyTo, discounted }) => (
  <MailLayout
    subject={subject}
    preview={`${summary.headline}. Ozvu se vám osobně do ${REPLY_WITHIN_HOURS} hodin.`}
    image="h-kalkulace.png"
    headline="Vaše cena je tady."
    mobileAmount={amountSize(summary.amount, 44)}
  >
    <Band tone="lime" padding="4px 36px 36px">
      <PriceHeadline amount={summary.amount} monthly={summary.monthlyNote} />
      <MailText bold={600} margin="10px 0 22px">
        {summary.yearlyNote ? `${summary.title}. ${summary.yearlyNote}` : summary.title}
      </MailText>
      <MailText margin="0 0 22px">
        Dobrý den, kalkulace mi dorazila. Projdu si ji a do {REPLY_WITHIN_HOURS} hodin se vám osobně ozvu. K ničemu vás nezavazuje.
      </MailText>
      <ActionButton href={mailtoHref(replyTo)} label="Upřesnit zadání" />
    </Band>
    <Band>
      <TitleImage title="rows" color={INK} adaptive />
      <PriceRows rows={summary.rows} />
      <MailText size={14} muted margin="6px 0 0">
        Cena je orientační, konečná nabídka vzniká po domluvě. Nejsem plátce DPH, daň se k ceně nepřičítá.
        {discounted && ` Sleva ${DISCOUNT_PERCENT} % platí jednou na zákazníka.`}
      </MailText>
    </Band>
    <Band tone="ink" padding="32px 36px 14px">
      <TitleImage title="steps" color={WHITE} />
      <table role="presentation" className="rows" width="100%" cellPadding="0" cellSpacing="0" border={0}>
        <tbody>
          {PROCESS_STEPS.map(({ title, desc }, index) => (
            <tr key={title}>
              <td width="56" valign="top" style={{ fontFamily: HEADING_FONT, fontSize: "30px", fontWeight: 700, lineHeight: 1, color: LIME, paddingBottom: "20px" }}>
                <Img
                  src={assetUrl(`c-${index + 1}.png`)}
                  width={NUMBER_WIDTHS[index]}
                  height={40}
                  alt={`${index + 1}`}
                  className="title"
                  style={{ display: "block", border: 0, color: LIME, font: `700 30px/1 ${HEADING_FONT}` }}
                />
              </td>
              <td valign="top" style={{ fontFamily: BODY_FONT, paddingBottom: "20px" }}>
                <MailText bold color={WHITE} margin="0 0 2px">
                  {title}
                </MailText>
                <MailText size={15} color="#d6dacd" margin="0">
                  {sentence(desc)}
                </MailText>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Band>
    <Band>
      <MailText bold={600} adaptive margin="0 0 18px">
        Napadlo vás mezitím něco dalšího? Stačí na tento e-mail odpovědět.
      </MailText>
      <ActionButton href={`${SITE_URL}/projekty`} label="Moje projekty" background={INK} color={WHITE} className="bk" />
    </Band>
    <CustomerSignature />
  </MailLayout>
);
export default CalculationCustomerEmail;