import { getServerSupabase } from "../server";

const WINDOW_MS = 10 * 60 * 1000;
const MAX_HITS = 10;
export const isFlooding = async (ip: string, signal?: AbortSignal): Promise<boolean> => {
  const supabase = getServerSupabase();
  if (!supabase) return false;
  const check = supabase.rpc("rate_limit_check", {
    p_ip: ip,
    p_window_ms: WINDOW_MS,
    p_max: MAX_HITS,
  });
  const { data, error } = await (signal ? check.abortSignal(signal) : check);
  if (error) {
    console.error("[rateLimit] Čtení selhalo:", error.message);
    return false;
  }
  return data === true;
};
export const recordAttempt = async (ip: string, signal?: AbortSignal): Promise<void> => {
  const supabase = getServerSupabase();
  if (!supabase) return;
  const record = supabase.rpc("rate_limit_record", { p_ip: ip });
  const { error } = await (signal ? record.abortSignal(signal) : record);
  if (error) console.error("[rateLimit] Zápis selhal:", error.message);
};