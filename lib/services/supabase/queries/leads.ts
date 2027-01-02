import { getServerSupabase } from "../server";
import type { Calculation } from "@/lib/calculationInput";
import { oneTimeLabel } from "@/lib/calculationSummary";
import { PRICING_VERSION } from "@/types/pricing";

const DUPLICATE_KEY = "23505";
export const calculationRow = ({ id, email, note, selection, price, discountFoundAt }: Omit<Calculation, "discountRefused">) => ({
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
  ...(note && { note }),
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