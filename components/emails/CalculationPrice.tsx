import type { FC } from "react";
import { Section, Text } from "@react-email/components";
import PriceBreakdown from "./PriceBreakdown";
import { eyebrow, price, priceBox, small } from "./emailTheme";
import type { CalculationSummary } from "@/lib/calculationSummary";

type CalculationPriceProps = {
  summary: CalculationSummary;
};
const CalculationPrice: FC<CalculationPriceProps> = ({ summary }) => (
  <>
    <Section style={priceBox}>
      <Text style={eyebrow}>{summary.title}</Text>
      <Text style={price}>{summary.headline}</Text>
      <Text style={{ ...small, margin: "10px 0 0" }}>
        Cena je orientační, konečná nabídka vzniká po domluvě. Nejsem plátce DPH, daň se k ceně nepřičítá.
      </Text>
    </Section>
    <Text style={{ ...eyebrow, margin: "0 0 6px" }}>Co se do ceny počítá</Text>
    <PriceBreakdown rows={summary.rows} />
  </>
);
export default CalculationPrice;