import type { FC } from "react";
import Band from "./Band";
import MailText from "./MailText";
import QuietLink from "./QuietLink";
import { MUTED, SITE_URL } from "./theme";

const OwnerFooter: FC = () => (
  <Band tone="panel" padding="18px 36px">
    <MailText size={13} muted margin="0">
      Automatická zpráva z <QuietLink href={SITE_URL} color={MUTED}>bobcermak.cz</QuietLink>. Zákazníkovi odpovíte tlačítkem nahoře.
    </MailText>
  </Band>
);
export default OwnerFooter;