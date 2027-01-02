import { needOf, needsFunction, toSelection, type Choice, type Quote } from "@/lib/calculatorChoice";
import { PAGES_LABEL, summarize } from "@/lib/calculationSummary";
import { formatCzk } from "@/lib/formatCzk";

export type PriceTotal = { label: string; short: string; value: string; whole?: boolean };
export type PriceRow = { label: string; value: string; saving?: boolean };
export type PriceView = { lead: string; amount: number | null; from: boolean; note?: string; totals: PriceTotal[]; rows: PriceRow[] };
const czk = (value: number, from = false) => `${from ? "od " : ""}${formatCzk(value)} Kč`;
// Everything the price block and the strip on a phone show, totals with nothing to pay are left out
export const priceView = (choice: Choice, quote: Quote): PriceView => {
  const empty = { from: false, totals: [], rows: [] };
  if (quote.kind === "call") return { ...empty, lead: "Cena", amount: null, note: "Řeknu ji po krátkém hovoru." };
  const { price } = quote;
  const once = price.oneTime > 0;
  const totals: PriceTotal[] = [];
  if (price.yearly) totals.push({ label: "Ročně za správu", short: "Ročně", value: czk(price.yearly) });
  if (price.monthly && once) totals.push({ label: "Měsíčně", short: "Měsíčně", value: czk(price.monthly) });
  if (price.firstYear !== null && (price.yearly || price.monthly))
    totals.push({ label: "Celkem za první rok", short: "První rok", value: czk(price.firstYear, price.from), whole: true });
  const rows = summarize(toSelection(choice), price)
    .rows.filter(({ label, total }) => !total && label !== PAGES_LABEL)
    .map(({ label, value }) => ({ label, value, ...(value.startsWith("-") && { saving: true }) }));
  return {
    lead: once ? "Jednorázově" : "Měsíčně",
    amount: once ? price.oneTime : price.monthly,
    from: price.from,
    note: needsFunction(choice) ? "Cena se zpřesní, jakmile vyberete funkci. Nemusíte, doladíme ji spolu." : needOf(choice).note,
    totals,
    rows: rows.length > 1 ? rows : [],
  };
};