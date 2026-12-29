import type { FC } from "react";
import Band from "./Band";
import MailText from "./MailText";
import QuietLink from "./QuietLink";
import { SITE_URL } from "./theme";

const OwnerFooter: FC = () => (
  <Band tone="ink" padding="18px 36px">
    <MailText size={13} color="#b9bfae" margin="0">
      Automatická zpráva z <QuietLink href={SITE_URL}>bobcermak.cz</QuietLink>. Zákazníkovi odpovíte tlačítkem nahoře.
    </MailText>
  </Band>
);
export default OwnerFooter;