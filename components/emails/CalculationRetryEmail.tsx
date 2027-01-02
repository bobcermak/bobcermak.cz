import type { FC } from "react";
import CalculationOwnerEmail from "./CalculationOwnerEmail";
import { pragueTime, type CalculationSummary } from "@/lib/calculationSummary";

type CalculationRetryEmailProps = {
  subject: string;
  summary: CalculationSummary;
  customer: string;
  note?: string;
  createdAt: string;
  maybeDelivered: boolean;
};
const CalculationRetryEmail: FC<CalculationRetryEmailProps> = ({ subject, summary, customer, note, createdAt, maybeDelivered }) => (
  <CalculationOwnerEmail
    subject={subject}
    summary={summary}
    customer={customer}
    note={note}
    notice={{
      label: "Opožděná kalkulace",
      text: `Zákazník ji odeslal ${pragueTime(createdAt)}. ${
        maybeDelivered ? "Odeslání prvního e-mailu se nepotvrdilo, možná už ale dorazil." : "První e-mail se nepovedlo odeslat."
      } Tahle zpráva je sestavená z databáze.`,
    }}
  />
);
export default CalculationRetryEmail;