import type { FC } from "react";
import ActionButton from "./mail/ActionButton";
import Band from "./mail/Band";
import CustomerSignature from "./mail/CustomerSignature";
import MailLayout from "./mail/MailLayout";
import MailText from "./mail/MailText";
import NoticeBox from "./mail/NoticeBox";
import PriceHeadline from "./mail/PriceHeadline";
import PriceRows from "./mail/PriceRows";
import SectionTitle from "./mail/SectionTitle";
import TextImage from "./mail/TextImage";
import VisitorText from "./mail/VisitorText";
import { mobileAmountSize } from "./mail/amount";
import type { TextImageName } from "./mail/textImages";
import { BODY_FONT, HEADING_FONT, LIME, mailtoHref, SITE_URL, WHITE } from "./mail/theme";
import type { CalculationSummary } from "@/lib/calculationSummary";
import { PROCESS_STEPS, REPLY_WITHIN_HOURS } from "@/types/lead";
import { DISCOUNT_PERCENT } from "@/types/pricing";

type CalculationCustomerEmailProps = {
  subject: string;
  summary: CalculationSummary;
  note?: string;
  replyTo: string;
  discounted: boolean;
};
const STEP_IMAGES: TextImageName[] = ["k-zadani", "k-navrh", "k-vyvoj", "k-upravy", "k-spusteni"];
const NUMBER_IMAGES: TextImageName[] = ["c-1", "c-2", "c-3", "c-4", "c-5"];
const sentence = (text: string) => `${text.charAt(0).toUpperCase()}${text.slice(1)}.`;
const CalculationCustomerEmail: FC<CalculationCustomerEmailProps> = ({ subject, summary, note, replyTo, discounted }) => (
  <MailLayout
    subject={subject}
    preview={`${summary.headline}. Ozvu se vám osobně do ${REPLY_WITHIN_HOURS} hodin.`}
    image="h-kalkulace.png"
    headline="Vaše cena je tady."
    mobileAmount={mobileAmountSize(summary.amount)}
  >
    <Band tone="lime" padding="4px 36px 30px">
      <PriceHeadline amount={summary.amount} monthly={summary.monthlyNote} />
    </Band>
    <Band padding="30px 36px 6px">
      <MailText bold={600} margin="0 0 10px">
        {summary.yearlyNote ? `${summary.title}. ${summary.yearlyNote}` : summary.title}
      </MailText>
      <MailText margin="0 0 22px">
        Dobrý den, kalkulace mi dorazila. Projdu si ji a do {REPLY_WITHIN_HOURS} hodin se vám osobně ozvu. K ničemu vás nezavazuje.
      </MailText>
      <ActionButton href={mailtoHref(replyTo)} label="b-upresnit" />
    </Band>
    <Band>
      <SectionTitle name="n-rozpis" />
      <PriceRows rows={summary.rows} />
      <MailText size={14} muted margin="6px 0 0">
        Cena je orientační, konečná nabídka vzniká po domluvě. Nejsem plátce DPH, daň se k ceně nepřičítá.
        {discounted && ` Sleva ${DISCOUNT_PERCENT} % platí jednou na zákazníka.`}
      </MailText>
    </Band>
    {note && (
      <Band padding="0 36px 30px">
        <NoticeBox label="Vaše poznámka">
          <VisitorText text={note} />
        </NoticeBox>
      </Band>
    )}
    <Band tone="panel" padding="32px 36px 14px">
      <SectionTitle name="n-dal" color={WHITE} />
      <table role="presentation" className="rows" width="100%" cellPadding="0" cellSpacing="0" border={0}>
        <tbody>
          {PROCESS_STEPS.map(({ title, desc }, index) => (
            <tr key={title}>
              <td width="56" valign="top" style={{ fontFamily: HEADING_FONT, fontSize: "30px", fontWeight: 700, lineHeight: 1, color: LIME, paddingBottom: "20px" }}>
                <TextImage name={NUMBER_IMAGES[index]} color={LIME} font={HEADING_FONT} size={30} />
              </td>
              <td valign="top" style={{ fontFamily: BODY_FONT, paddingBottom: "20px" }}>
                <TextImage name={STEP_IMAGES[index]} color={WHITE} margin="0 0 2px" />
                <MailText size={15} margin="0">
                  {sentence(desc)}
                </MailText>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Band>
    <Band>
      <MailText bold={600} margin="0 0 18px">
        Napadlo vás mezitím něco dalšího? Stačí na tento e-mail odpovědět.
      </MailText>
      <ActionButton href={`${SITE_URL}/projekty`} label="b-projekty" />
    </Band>
    <CustomerSignature />
  </MailLayout>
);
export default CalculationCustomerEmail;