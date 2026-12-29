import type { FC } from "react";
import Band from "./Band";
import MailText from "./MailText";
import QuietLink from "./QuietLink";
import { ON_INK, SITE_URL } from "./theme";

const OwnerFooter: FC = () => (
  <Band tone="ink" padding="18px 36px">
    <MailText size={13} color={ON_INK} margin="0">
      Automatická zpráva z <QuietLink href={SITE_URL} color={ON_INK}>bobcermak.cz</QuietLink>. Zákazníkovi odpovíte tlačítkem nahoře.
    </MailText>
  </Band>
);
export default OwnerFooter;