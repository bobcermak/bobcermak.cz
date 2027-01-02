import type { FC } from "react";
import ActionButton from "./mail/ActionButton";
import Band from "./mail/Band";
import MailLayout from "./mail/MailLayout";
import MailText from "./mail/MailText";
import NoticeBox from "./mail/NoticeBox";
import OwnerFooter from "./mail/OwnerFooter";
import QuietLink from "./mail/QuietLink";
import VisitorText from "./mail/VisitorText";
import { WHITE } from "./mail/theme";
import { showPhone } from "@/lib/phone";

type CallOwnerEmailProps = { subject: string; phone: string; when: string; about: string };
const CallOwnerEmail: FC<CallOwnerEmailProps> = ({ subject, phone, when, about }) => (
  <MailLayout subject={subject} preview={`${when}, ${showPhone(phone)}`} image="h-bob-hovor.png" headline="Někdo chce hovor." dark>
    <Band padding="0 36px 32px">
      <MailText heading size={30} margin="0 0 8px">{when}</MailText>
      <MailText bold={600} margin="0 0 20px">Zákazník čeká, až čas potvrdíte.</MailText>
      <MailText heading size={22} margin="0 0 20px">
        <QuietLink href={`tel:${phone}`} color={WHITE}>{showPhone(phone)}</QuietLink>
      </MailText>
      <ActionButton href={`tel:${phone}`} label="b-zavolat" />
    </Band>
    {about && (
      <Band>
        <NoticeBox label="O čem si promluvit" large>
          <VisitorText text={about} />
        </NoticeBox>
      </Band>
    )}
    <OwnerFooter />
  </MailLayout>
);
export default CallOwnerEmail;