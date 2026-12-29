import type { FC } from "react";
import ActionButton from "./mail/ActionButton";
import Band from "./mail/Band";
import MailLayout from "./mail/MailLayout";
import MailText from "./mail/MailText";
import NoticeBox from "./mail/NoticeBox";
import OwnerFooter from "./mail/OwnerFooter";
import QuietLink from "./mail/QuietLink";
import VisitorText from "./mail/VisitorText";
import { INK, LIME, mailtoHref, WHITE } from "./mail/theme";

type ContactOwnerEmailProps = {
  subject: string;
  customer: string;
  name: string;
  topic: string;
  message: string;
  promoLabel?: string;
};
const ContactOwnerEmail: FC<ContactOwnerEmailProps> = ({ subject, customer, name, topic, message, promoLabel }) => (
  <MailLayout subject={subject} preview={message.slice(0, 120)} image="h-bob-dotaz.png" headline="Nový dotaz." dark>
    <Band tone="ink" padding="0 36px 32px">
      <MailText heading size={22} color={LIME} margin="0 0 8px">
        <QuietLink href={mailtoHref(customer)}>{customer}</QuietLink>
      </MailText>
      <MailText bold={600} color={WHITE} margin="0 0 20px">
        Jméno: {name || "neuvedeno"}. Téma: {topic}.
      </MailText>
      <ActionButton href={mailtoHref(customer)} label="Odpovědět zákazníkovi" background={LIME} color={INK} />
    </Band>
    {promoLabel && (
      <Band padding="28px 36px">
        <NoticeBox label="Má nárok na akci" lime>
          {promoLabel}
        </NoticeBox>
      </Band>
    )}
    <Band tone="soft">
      <MailText size={14} bold muted margin="0 0 8px">
        Zpráva
      </MailText>
      <MailText size={20} bold={600} adaptive margin="0" lineHeight={1.45}>
        <VisitorText text={message} />
      </MailText>
    </Band>
    <OwnerFooter />
  </MailLayout>
);
export default ContactOwnerEmail;