import { getServerSupabase } from "../server";
import type { StoredCalculation } from "@/lib/calculationSummary";

export type WaitingLead = StoredCalculation & { id: string; email: string; created_at: string };
const retryAccess = () => {
  const key = process.env.LEAD_RETRY_KEY;
  if (!key) {
    console.error("[leadRetry] Chybí LEAD_RETRY_KEY.");
    return null;
  }
  const supabase = getServerSupabase();
  return supabase && { supabase, key };
};
export const claimWaitingLeads = async (signal: AbortSignal): Promise<WaitingLead[] | null> => {
  const access = retryAccess();
  if (!access) return null;
  const { data, error } = await access.supabase.rpc("lead_retry_claim", { p_key: access.key }).abortSignal(signal);
  if (!error) return data ?? [];
  console.error("[leadRetry] Vyzvednutí selhalo:", error.message);
  return null;
};
export const markOwnerNotified = async (id: string, signal: AbortSignal): Promise<boolean> => {
  const access = retryAccess();
  if (!access) return false;
  const { error } = await access.supabase.rpc("lead_retry_mark", { p_key: access.key, p_id: id }).abortSignal(signal);
  if (error) console.error("[leadRetry] Označení selhalo:", error.message);
  return !error;
};
export const hasOverdueLead = async (signal: AbortSignal): Promise<boolean | null> => {
  const access = retryAccess();
  if (!access) return null;
  const { data, error } = await access.supabase.rpc("lead_retry_overdue", { p_key: access.key }).abortSignal(signal);
  if (!error && typeof data === "boolean") return data;
  console.error("[leadRetry] Kontrola selhala:", error?.message ?? "neplatná odpověď");
  return null;
};