import type { FC } from "react";
import { Hr, Link, Section, Text } from "@react-email/components";
import CalculationPrice from "./CalculationPrice";
import EmailShell from "./EmailShell";
import ProcessSteps from "./ProcessSteps";
import { button, divider, EMAIL_COLORS, eyebrow, heading, link, paragraph, small } from "./emailTheme";
import type { CalculationSummary } from "@/lib/calculationSummary";
import { REPLY_WITHIN_HOURS } from "@/types/lead";
import { DISCOUNT_PERCENT } from "@/types/pricing";

type CalculationCustomerEmailProps = {
  summary: CalculationSummary;
  replyTo: string;
  discounted: boolean;
};
const CalculationCustomerEmail: FC<CalculationCustomerEmailProps> = ({ summary, replyTo, discounted }) => (
  <EmailShell
    preview={`${summary.headline}. Ozvu se do ${REPLY_WITHIN_HOURS} hodin.`}
    label="Potvrzení ceny"
    accent={EMAIL_COLORS.blueStrong}
  >
    <Text style={heading}>Dobrý den,</Text>
    <Text style={paragraph}>
      vaše kalkulace mi dorazila. Projdu si ji a ozvu se osobně do {REPLY_WITHIN_HOURS} hodin.
      K ničemu vás nezavazuje.
    </Text>
    <CalculationPrice summary={summary} />
    {discounted && <Text style={{ ...small, margin: "14px 0 0" }}>Sleva {DISCOUNT_PERCENT} % platí jednou na zákazníka.</Text>}
    <Text style={{ ...eyebrow, margin: "22px 0 10px" }}>Jak probíhá spolupráce</Text>
    <ProcessSteps accent={EMAIL_COLORS.blueStrong} />
    <Hr style={divider} />
    <Section>
      <Link href="https://bobcermak.cz/projekty" style={button}>
        Podívejte se na moje projekty
      </Link>
    </Section>
    <Text style={{ ...paragraph, margin: "26px 0 0" }}>
      Napadlo vás mezitím něco dalšího? Stačí odpovědět na tenhle e-mail.
    </Text>
    <Text style={{ ...small, margin: "18px 0 0", color: EMAIL_COLORS.text2 }}>
      Bob Čermák
      <br />
      <Link href={`mailto:${replyTo}`} style={link}>
        {replyTo}
      </Link>
    </Text>
  </EmailShell>
);
export default CalculationCustomerEmail;