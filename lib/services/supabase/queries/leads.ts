import { getServerSupabase } from "../server";
import type { Calculation } from "@/lib/calculationInput";
import { oneTimeLabel } from "@/lib/calculationSummary";
import type { CalculatorType } from "@/lib/calculator";
import { PRICING_VERSION } from "@/types/pricing";

export type LeadSource = "kalkulacka" | "dotazy";
export type LeadRow = {
  source: LeadSource;
  email: string;
  name: string;
  projectType: CalculatorType;
  pages: number;
  extras: string[];
  rush: boolean;
  yearly: boolean;
  priceLabel: string;
  priceLow: number;
};
export const insertLead = async (lead: LeadRow): Promise<boolean> => {
  const supabase = getServerSupabase();
  if (!supabase) return false;
  const { error } = await supabase.from("leads").insert({
    source: lead.source,
    email: lead.email,
    name: lead.name || null,
    project_type: lead.projectType,
    pages: lead.pages,
    extras: lead.extras,
    rush: lead.rush,
    yearly: lead.yearly,
    price_label: lead.priceLabel,
    price_low: lead.priceLow,
    status: "new",
  });
  if (error) {
    console.error("[leads] Zápis selhal:", error.message);
    return false;
  }
  console.info("[leads] Uloženo");
  return true;
};
const DUPLICATE_KEY = "23505";
export const calculationRow = ({ id, email, selection, price, discountFoundAt }: Omit<Calculation, "discountRefused">) => ({
  id,
  source: "kalkulacka",
  status: "new",
  email,
  project_type: selection.base,
  pages: selection.pages,
  extras: selection.items,
  langs: selection.langs,
  care: selection.care,
  payment: selection.payment,
  rush: selection.rush,
  yearly: true,
  one_time: price.oneTime,
  price_low: price.oneTime,
  yearly_price: price.yearly,
  monthly: price.monthly,
  price_from: price.from,
  price_label: oneTimeLabel(price),
  savings: price.savings,
  discount_found_at: discountFoundAt,
  pricing_version: PRICING_VERSION,
});
export const insertCalculation = async (calculation: Calculation, signal: AbortSignal): Promise<boolean> => {
  const supabase = getServerSupabase();
  if (!supabase) return false;
  const { error } = await supabase.from("leads").insert(calculationRow(calculation)).abortSignal(signal);
  if (!error || error.code === DUPLICATE_KEY) return true;
  console.error("[leads] Zápis selhal:", error.message);
  return false;
};