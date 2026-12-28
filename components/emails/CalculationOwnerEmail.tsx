import type { FC } from "react";
import { Link, Section, Text } from "@react-email/components";
import CalculationPrice from "./CalculationPrice";
import EmailShell from "./EmailShell";
import { EMAIL_COLORS, eyebrow, heading, link, paragraph, priceBox } from "./emailTheme";
import type { CalculationSummary } from "@/lib/calculationSummary";

type CalculationOwnerEmailProps = {
  summary: CalculationSummary;
  customer: string;
  stored: boolean;
};
const CalculationOwnerEmail: FC<CalculationOwnerEmailProps> = ({ summary, customer, stored }) => (
  <EmailShell preview={`${summary.title}, ${summary.headline}`} label="Nová kalkulace" accent={EMAIL_COLORS.blueStrong}>
    <Text style={heading}>Nová kalkulace</Text>
    <Text style={paragraph}>
      Zákazník:{" "}
      <Link href={`mailto:${customer}`} style={link}>
        {customer}
      </Link>
    </Text>
    {!stored && (
      <Section style={{ ...priceBox, borderColor: EMAIL_COLORS.peachStrong }}>
        <Text style={eyebrow}>Neuložená poptávka</Text>
        <Text style={{ ...paragraph, margin: "10px 0 0", color: EMAIL_COLORS.ink }}>
          Uložení se nepotvrdilo, poptávka v databázi možná není. Všechno, co zákazník poslal, je v tomhle e-mailu.
        </Text>
      </Section>
    )}
    <CalculationPrice summary={summary} />
  </EmailShell>
);
export default CalculationOwnerEmail;