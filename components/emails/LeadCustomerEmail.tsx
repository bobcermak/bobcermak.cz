import type { FC } from "react";
import { Hr, Link, Section, Text } from "@react-email/components";
import EmailShell from "./EmailShell";
import PriceBreakdown from "./PriceBreakdown";
import ProcessSteps from "./ProcessSteps";
import { button, divider, EMAIL_COLORS, eyebrow, heading, link, paragraph, price, priceBox, small } from "./emailTheme";
import type { CalculatorResult } from "@/lib/calculator";
import { BRAND_FULL_NAME } from "@/types/brand";
import { REPLY_WITHIN_HOURS } from "@/types/lead";
import { DEFAULT_SITE_SETTINGS } from "@/types/siteSettings";

type LeadCustomerEmailProps = {
  name: string;
  result: CalculatorResult;
  typeLabel: string;
  promo?: boolean;
  accent: string;
  replyTo: string;
  promoClaimLabel?: string;
  promoClaimNote?: string;
};
const LeadCustomerEmail: FC<LeadCustomerEmailProps> = ({
  name,
  result,
  typeLabel,
  promo,
  accent,
  replyTo,
  promoClaimLabel = DEFAULT_SITE_SETTINGS.promoClaimLabel,
  promoClaimNote = DEFAULT_SITE_SETTINGS.promoClaimNote,
}) => (
  <EmailShell
    preview={`${result.rangeLabel}. Ozvu se do ${REPLY_WITHIN_HOURS} hodin.`}
    label="Potvrzení ceny"
    accent={accent}
  >
    <Text style={heading}>Díky, {name || "kámo"} 👋</Text>
    <Text style={paragraph}>
      Cena z kalkulačky mi dorazila. Projdu si ji a ozvu se osobně do {REPLY_WITHIN_HOURS} hodin.
      Nezávazně si řekneme, co potřebuješ.
    </Text>
    <Section style={priceBox}>
      <Text style={eyebrow}>{typeLabel}</Text>
      <Text style={price}>{result.rangeLabel}</Text>
      <Text style={{ ...small, margin: "10px 0 0" }}>
        Je to orientační odhad, přesnou cenu doladíme podle detailů.
      </Text>
    </Section>
    {promo && (
      <Section style={{ ...priceBox, borderColor: EMAIL_COLORS.blueStrong }}>
        <Text style={eyebrow}>{promoClaimLabel}</Text>
        <Text style={{ ...paragraph, margin: "10px 0 0", color: EMAIL_COLORS.ink }}>
          {promoClaimNote}
        </Text>
      </Section>
    )}
    <Text style={{ ...eyebrow, margin: "0 0 6px" }}>Co se do ceny počítá</Text>
    <PriceBreakdown rows={result.rows} />
    <Text style={{ ...eyebrow, margin: "22px 0 10px" }}>Jak probíhá spolupráce</Text>
    <ProcessSteps accent={accent} />
    <Hr style={divider} />
    <Section>
      <Link href="https://bobcermak.cz/projekty" style={button}>
        Mrkni na moje projekty
      </Link>
    </Section>
    <Text style={{ ...paragraph, margin: "26px 0 0" }}>
      Napadlo tě mezitím něco dalšího? Stačí odpovědět na tenhle e-mail.
    </Text>
    <Text style={{ ...small, margin: "18px 0 0", color: EMAIL_COLORS.text2 }}>
      {BRAND_FULL_NAME}
      <br />
      <Link href={`mailto:${replyTo}`} style={link}>
        {replyTo}
      </Link>
    </Text>
  </EmailShell>
);
export default LeadCustomerEmail;