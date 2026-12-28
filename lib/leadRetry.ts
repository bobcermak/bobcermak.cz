import { startDeadline } from "@/lib/deadline";
import { canSendRetry, sendRetryEmail } from "@/lib/services/resend/sendRetryEmail";
import { claimWaitingLeads, markOwnerNotified } from "@/lib/services/supabase/queries/leadRetry";

const TOTAL_MS = 19_000;
const DB_MS = 4_000;
const RESEND_MS = 4_000;
const MARK_MS = 2_000;
// Mails the owner every stored calculation without a confirmed e-mail, starts only what still fits into the time limit
export const retryLeads = async (): Promise<boolean> => {
  const end = Date.now() + TOTAL_MS;
  const deadline = startDeadline(TOTAL_MS);
  if (!canSendRetry()) {
    console.error("[leadRetry] Chybí RESEND_API_KEY nebo LEAD_TO_EMAIL, nic se neposílá.");
    return false;
  }
  const leads = await claimWaitingLeads(deadline(DB_MS));
  if (!leads) return false;
  let done = 0;
  for (const lead of leads) {
    if (end - Date.now() < RESEND_MS + MARK_MS) break;
    try {
      const sent = await sendRetryEmail(lead, () => deadline(RESEND_MS));
      if (sent && (await markOwnerNotified(lead.id, deadline(MARK_MS)))) done += 1;
    } catch (error) {
      console.error(`[leadRetry] ${lead.id} nejde sestavit:`, error);
    }
  }
  console.info(`[leadRetry] Vyzvednuto ${leads.length}, vyřízeno ${done}`);
  return done === leads.length;
};