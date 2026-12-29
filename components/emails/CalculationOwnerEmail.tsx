import type { FC, ReactNode } from "react";
import ActionButton from "./mail/ActionButton";
import Band from "./mail/Band";
import MailLayout from "./mail/MailLayout";
import MailText from "./mail/MailText";
import NoticeBox from "./mail/NoticeBox";
import OwnerFooter from "./mail/OwnerFooter";
import PriceHeadline from "./mail/PriceHeadline";
import PriceRows from "./mail/PriceRows";
import QuietLink from "./mail/QuietLink";
import TitleImage from "./mail/TitleImage";
import { amountSize, INK, LIME, mailtoHref, WHITE } from "./mail/theme";
import type { CalculationSummary } from "@/lib/calculationSummary";

type CalculationOwnerEmailProps = {
  subject: string;
  summary: CalculationSummary;
  customer: string;
  notice?: { label: string; text: ReactNode };
};
const CalculationOwnerEmail: FC<CalculationOwnerEmailProps> = ({ subject, summary, customer, notice }) => (
  <MailLayout
    subject={subject}
    preview={`${customer}, ${summary.title}.`}
    image="h-bob-kalkulace.png"
    headline="Nová kalkulace."
    mobileAmount={amountSize(summary.amount, 44)}
    dark
  >
    <Band tone="ink" padding="0 36px 32px">
      <PriceHeadline amount={summary.amount} monthly={summary.monthlyNote} color={LIME} />
      <MailText bold={600} color={WHITE} margin="10px 0 20px">
        {summary.title} od <QuietLink href={mailtoHref(customer)}>{customer}</QuietLink>
      </MailText>
      <ActionButton href={mailtoHref(customer)} label="Odpovědět zákazníkovi" background={LIME} color={INK} />
    </Band>
    {notice && (
      <Band padding="28px 36px 0">
        <NoticeBox label={notice.label} lime>
          {notice.text}
        </NoticeBox>
      </Band>
    )}
    <Band>
      <TitleImage title="choice" color={INK} adaptive />
      <PriceRows rows={summary.rows} />
      <MailText size={14} muted margin="6px 0 0">
        Cena je orientační, konečná nabídka vzniká po domluvě. Nejsem plátce DPH, daň se k ceně nepřičítá.
      </MailText>
    </Band>
    <OwnerFooter />
  </MailLayout>
);
export default CalculationOwnerEmail;