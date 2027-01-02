import { getServerSupabase } from "../server";
import { INQUIRY_TOPIC, type CallWindow } from "@/types/inquiry";

export type MessageRow = {
  id: string;
  name: string;
  email: string;
  phone?: string;
  callWindow?: CallWindow;
  callAt?: string;
  message: string;
};
const DUPLICATE_KEY = "23505";
// The same id never makes a second row
export const insertMessage = async (row: MessageRow, signal: AbortSignal): Promise<boolean> => {
  const supabase = getServerSupabase();
  if (!supabase) return false;
  const { error } = await supabase
    .from("messages")
    .insert({
      id: row.id,
      source: row.callAt ? "hovor" : "dotazy",
      name: row.name || null,
      email: row.email || null,
      ...(row.phone && { phone: row.phone, call_window: row.callWindow }),
      ...(row.callAt && { call_at: row.callAt }),
      topic: INQUIRY_TOPIC,
      message: row.message,
      status: "new",
    })
    .abortSignal(signal);
  if (!error || error.code === DUPLICATE_KEY) return true;
  console.error("[messages] Zápis selhal:", error.message);
  return false;
};