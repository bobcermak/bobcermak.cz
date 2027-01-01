import type { FC } from "react";
import ActionButton from "./mail/ActionButton";
import Band from "./mail/Band";
import MailLayout from "./mail/MailLayout";
import MailText from "./mail/MailText";
import NoticeBox from "./mail/NoticeBox";
import OwnerFooter from "./mail/OwnerFooter";
import QuietLink from "./mail/QuietLink";
import VisitorText from "./mail/VisitorText";
import { LIME, mailtoHref, WHITE } from "./mail/theme";
import { showPhone } from "@/lib/phone";
import { INQUIRY_TOPIC } from "@/types/inquiry";

type ContactOwnerEmailProps = {
  subject: string;
  customer: string;
  phone?: string;
  callTime?: string;
  proposal?: string;
  name: string;
  message: string;
  promoLabel?: string;
};
const ContactOwnerEmail: FC<ContactOwnerEmailProps> = ({ subject, customer, phone, callTime, proposal, name, message, promoLabel }) => {
  const contactHref = phone ? `tel:${phone}` : mailtoHref(customer);
  return (
    <MailLayout subject={subject} preview={message.slice(0, 120)} image="h-bob-dotaz-2.png" headline="Nový dotaz." dark>
      <Band padding="0 36px 32px">
        <MailText heading size={phone ? 30 : 22} margin="0 0 8px">
          <QuietLink href={contactHref} color={WHITE}>{phone ? showPhone(phone) : customer}</QuietLink>
        </MailText>
        <MailText bold={600} margin="0 0 20px">
          Jméno: {name || "neuvedeno"}. Téma: {INQUIRY_TOPIC}.
        </MailText>
        <ActionButton href={contactHref} label={phone ? "b-zavolat" : "b-odpovedet"} />
      </Band>
      {promoLabel && (
        <Band padding="28px 36px 0">
          <NoticeBox label="Má nárok na akci">
            {promoLabel}
          </NoticeBox>
        </Band>
      )}
      {phone && proposal && (
        <Band padding="28px 36px 0">
          <NoticeBox label="Nejdřív poslat zprávu, text ke zkopírování">
            <span style={{ userSelect: "all" }}>{proposal}</span>
          </NoticeBox>
          <MailText bold={600} margin="12px 0 0">
            <a href={`sms:${phone}?&body=${encodeURIComponent(proposal)}`} style={{ color: LIME }}>
              <span style={{ color: LIME }}>Otevřít v telefonu jako SMS</span>
            </a>
          </MailText>
        </Band>
      )}
      {callTime && (
        <Band padding="28px 36px 0">
          <NoticeBox label="Kdy zavolat">
            Ve všední den {callTime}.
          </NoticeBox>
        </Band>
      )}
      <Band>
        <NoticeBox label="Zpráva" large>
          <VisitorText text={message} />
        </NoticeBox>
      </Band>
      <OwnerFooter />
    </MailLayout>
  );
};
export default ContactOwnerEmail;