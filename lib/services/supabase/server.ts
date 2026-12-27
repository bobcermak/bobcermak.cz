import { createClient } from "@supabase/supabase-js";
import { dbSchema } from "@/lib/env";

export const getServerSupabase = () => {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_ANON_KEY;
  if (!url || !key) {
    console.warn("[supabase] Chybí SUPABASE_URL nebo SUPABASE_ANON_KEY.");
    return null;
  }
  return createClient(url, key, { auth: { persistSession: false }, db: { schema: dbSchema() } });
};