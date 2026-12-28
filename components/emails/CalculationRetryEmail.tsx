import type { FC } from "react";
import { Link, Text } from "@react-email/components";
import CalculationPrice from "./CalculationPrice";
import EmailShell from "./EmailShell";
import { EMAIL_COLORS, heading, link, paragraph } from "./emailTheme";
import { pragueTime, type CalculationSummary } from "@/lib/calculationSummary";

type CalculationRetryEmailProps = {
  summary: CalculationSummary;
  customer: string;
  createdAt: string;
  maybeDelivered: boolean;
};
const CalculationRetryEmail: FC<CalculationRetryEmailProps> = ({ summary, customer, createdAt, maybeDelivered }) => (
  <EmailShell preview={`${summary.title}, ${summary.headline}`} label="Opožděná kalkulace" accent={EMAIL_COLORS.blueStrong}>
    <Text style={heading}>Opožděná kalkulace</Text>
    <Text style={paragraph}>
      Zákazník:{" "}
      <Link href={`mailto:${customer}`} style={link}>
        {customer}
      </Link>
      <br />
      Odeslal ji {pragueTime(createdAt)}.
    </Text>
    <Text style={paragraph}>
      {maybeDelivered
        ? "Odeslání prvního e-mailu se nepotvrdilo, možná už ale dorazil. Tahle zpráva je sestavená z databáze."
        : "První e-mail se nepovedlo odeslat. Tahle zpráva je sestavená z databáze."}
    </Text>
    <CalculationPrice summary={summary} />
  </EmailShell>
);
export default CalculationRetryEmail;