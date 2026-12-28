import { hasOverdueLead } from "@/lib/services/supabase/queries/leadRetry";

const KEEP_MS = 60_000;
const DB_MS = 4_000;
let kept: { until: number; healthy: Promise<boolean> } | undefined;

const check = async () => (await hasOverdueLead(AbortSignal.timeout(DB_MS))) === false;
export const dynamic = "force-dynamic";
export const GET = async () => {
  if (!kept || kept.until <= Date.now()) kept = { until: Date.now() + KEEP_MS, healthy: check() };
  return new Response(null, { status: (await kept.healthy) ? 200 : 503, headers: { "Cache-Control": "no-store" } });
};