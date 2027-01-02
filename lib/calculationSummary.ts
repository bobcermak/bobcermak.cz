import { formatCzk } from "@/lib/formatCzk";
import { itemById, type Price, type Saving, type Selection } from "@/lib/pricing";
import { BASES, CARE, DEALS, DISCOUNT_PERCENT, LANG_ID, PAGES, RUSH_PERCENT, type BaseId, type CareId } from "@/types/pricing";

const czk = (value: number, from = false) => `${from ? "od " : ""}${formatCzk(value)} Kč`;
type Totals = Pick<Price, "oneTime" | "yearly" | "monthly" | "from">;
export const oneTimeLabel = ({ oneTime, from }: Totals) => czk(oneTime, from);
export const baseLabel = ({ base }: Pick<Selection, "base">) =>
  base === "none" ? "Grafika, kontrola nebo vylepšení webu" : BASES[base].label;
export const PAGES_LABEL = "Počet stránek";
const pagesRow = (pages: number) => ({ label: PAGES_LABEL, value: pages >= PAGES.max ? `${PAGES.max} a víc` : String(pages) });
const savingRow = ({ id, amount }: Saving) => {
  const label = DEALS.find((deal) => deal.id === id)?.label ?? `Sleva ${DISCOUNT_PERCENT} %`;
  return { label, value: `-${czk(amount)}` };
};
export type SummaryRow = { label: string; value: string; total?: boolean };
const totalRows = (totals: Totals) => {
  const rows: SummaryRow[] = [];
  if (totals.oneTime) rows.push({ label: "Celkem jednorázově", value: oneTimeLabel(totals), total: true });
  if (totals.yearly !== 0) rows.push({ label: "Celkem ročně", value: totals.yearly ? czk(totals.yearly) : "podle rozsahu", total: true });
  if (totals.monthly) rows.push({ label: "Celkem měsíčně", value: czk(totals.monthly), total: true });
  return rows;
};
export const headlineOf = (totals: Totals) =>
  [totals.oneTime && oneTimeLabel(totals), totals.monthly && `${czk(totals.monthly)} měsíčně`].filter(Boolean).join(" a ");
// Both prices as texts that really differ, the yearly one when what is paid first stays the same
export const priceChange = (old: Totals, next: Totals) => {
  const texts = [old, next].map(headlineOf);
  return texts[0] === texts[1] ? [old, next].map(({ yearly }) => `${czk(yearly ?? 0)} ročně`) : texts;
};
// The big amount is the one-time price, or the monthly one when nothing is paid at once
const priceOf = (totals: Totals) => ({
  headline: headlineOf(totals),
  amount: totals.oneTime ? oneTimeLabel(totals) : czk(totals.monthly),
  monthlyNote: totals.oneTime ? (totals.monthly ? `a ${czk(totals.monthly)} měsíčně` : null) : "měsíčně",
  yearlyNote: totals.yearly ? `Roční správa ${czk(totals.yearly).replace(/ /g, "\u00a0")}.` : null,
});
const foundRow = (time: string) => ({ label: "Sleva nalezená", value: pragueTime(time) });
// Lists the choice and every price of a calculation for the e-mails, rows with nothing to pay are left out
export const summarize = (selection: Selection, price: Price, discountFoundAt?: string) => {
  const { base, pages, langs, care, payment } = selection;
  const website = base === "start" || base === "byznys";
  const rows: SummaryRow[] = price.lines.map(({ id, label, price: value, from }) => ({
    label: id === LANG_ID ? `${label} (${langs}×)` : label,
    value: value ? czk(value, from) : id === base ? "v předplatném" : "v ceně",
  }));
  if (website) rows.push(pagesRow(pages));
  rows.push(...price.savings.map(savingRow));
  if (discountFoundAt) rows.push(foundRow(discountFoundAt));
  if (price.rushFee) rows.push({ label: `Dodání do 3 týdnů (+${RUSH_PERCENT} %)`, value: czk(price.rushFee) });
  if (website && payment === "subscription") rows.push({ label: `Předplatné ${BASES[base].label}`, value: `${czk(BASES[base].subscription)} měsíčně` });
  if (care !== "none") rows.push({ label: `Měsíční plán ${CARE[care].label}`, value: `${czk(CARE[care].monthly)} měsíčně` });
  rows.push(...totalRows(price));
  if (price.firstYear !== null) rows.push({ label: "Celkem za první rok", value: czk(price.firstYear, price.from), total: true });
  return { title: baseLabel(selection), ...priceOf(price), rows };
};
export type CalculationSummary = ReturnType<typeof summarize>;
export type StoredCalculation = {
  project_type: string;
  pages: number;
  extras: string[];
  langs: number | null;
  care: string | null;
  payment: string | null;
  rush: boolean;
  one_time: number | null;
  yearly_price: number | null;
  monthly: number | null;
  price_from: boolean | null;
  savings: unknown[] | null;
  discount_found_at: string | null;
  note: string | null;
};
const isSaving = (value: unknown): value is Saving => {
  const { id, amount } = (value ?? {}) as Partial<Saving>;
  return typeof id === "string" && typeof amount === "number";
};
export const pragueTime = (time: string) =>
  new Date(time).toLocaleString("cs-CZ", { timeZone: "Europe/Prague", dateStyle: "medium", timeStyle: "short" });
// Describes a stored row with its own prices, the price list may have changed since then
export const summarizeStored = (row: StoredCalculation): CalculationSummary => {
  const known = row.project_type === "none" || Object.hasOwn(BASES, row.project_type);
  const website = row.project_type === "start" || row.project_type === "byznys";
  const totals = {
    oneTime: row.one_time ?? 0,
    yearly: row.project_type === "app" ? null : (row.yearly_price ?? 0),
    monthly: row.monthly ?? 0,
    from: Boolean(row.price_from),
  };
  const rows: SummaryRow[] = row.extras.map((id) => {
    const label = itemById(id)?.label ?? id;
    return { label: id === LANG_ID ? `${label} (${row.langs ?? 1}×)` : label, value: "vybráno" };
  });
  if (website) rows.push(pagesRow(row.pages));
  rows.push(...(row.savings ?? []).filter(isSaving).map(savingRow));
  if (row.discount_found_at) rows.push(foundRow(row.discount_found_at));
  if (row.rush) rows.push({ label: "Dodání do 3 týdnů", value: "ano" });
  if (row.payment === "subscription") rows.push({ label: "Platba", value: "předplatné" });
  if (row.care && row.care !== "none") rows.push({ label: "Měsíční plán", value: CARE[row.care as CareId]?.label ?? row.care });
  rows.push(...totalRows(totals));
  return { title: known ? baseLabel({ base: row.project_type as BaseId }) : row.project_type, ...priceOf(totals), rows };
};