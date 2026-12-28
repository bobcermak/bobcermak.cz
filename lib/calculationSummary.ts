import { formatCzk, type BreakdownRow } from "@/lib/calculator";
import type { Price, Selection } from "@/lib/pricing";
import { BASES, CARE, DEALS, DISCOUNT_PERCENT, LANG_ID, PAGES, RUSH_PERCENT } from "@/types/pricing";

const czk = (value: number, from = false) => `${from ? "od " : ""}${formatCzk(value)} Kč`;
export const oneTimeLabel = ({ oneTime, from }: Price) => czk(oneTime, from);
export const baseLabel = ({ base }: Selection) =>
  base === "none" ? "Grafika, kontrola nebo vylepšení webu" : BASES[base].label;
// Lists the choice and every price of a calculation for the e-mails, rows with nothing to pay are left out
export const summarize = (selection: Selection, price: Price) => {
  const { base, pages, langs, care, payment } = selection;
  const website = base === "start" || base === "byznys";
  const rows: BreakdownRow[] = price.lines.map(({ id, label, price: value, from }) => ({
    label: id === LANG_ID ? `${label} (${langs}×)` : label,
    value: value ? czk(value, from) : id === base ? "v předplatném" : "v ceně",
  }));
  if (website) rows.push({ label: "Počet stránek", value: pages >= PAGES.max ? `${PAGES.max} a víc` : String(pages) });
  price.savings.forEach(({ id, amount }) => {
    const label = DEALS.find((deal) => deal.id === id)?.label ?? `Sleva ${DISCOUNT_PERCENT} %`;
    rows.push({ label, value: `-${czk(amount)}` });
  });
  if (price.rushFee) rows.push({ label: `Dodání do 3 týdnů (+${RUSH_PERCENT} %)`, value: czk(price.rushFee) });
  if (website && payment === "subscription") rows.push({ label: `Předplatné ${BASES[base].label}`, value: `${czk(BASES[base].subscription)} měsíčně` });
  if (care !== "none") rows.push({ label: `Měsíční plán ${CARE[care].label}`, value: `${czk(CARE[care].monthly)} měsíčně` });
  if (price.oneTime) rows.push({ label: "Celkem jednorázově", value: oneTimeLabel(price) });
  if (price.yearly !== 0) rows.push({ label: "Celkem ročně", value: price.yearly ? czk(price.yearly) : "podle rozsahu" });
  if (price.monthly) rows.push({ label: "Celkem měsíčně", value: czk(price.monthly) });
  if (price.firstYear !== null) rows.push({ label: "Celkem za první rok", value: czk(price.firstYear, price.from) });
  const headline = [price.oneTime && oneTimeLabel(price), price.monthly && `${czk(price.monthly)} měsíčně`].filter(Boolean).join(" a ");
  return { title: baseLabel(selection), headline, rows };
};
export type CalculationSummary = ReturnType<typeof summarize>;