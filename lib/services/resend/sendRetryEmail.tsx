import CalculationRetryEmail from "@/components/emails/CalculationRetryEmail";
import { summarizeStored } from "@/lib/calculationSummary";
import type { WaitingLead } from "@/lib/services/supabase/queries/leadRetry";
import { calculatorFrom, getResend, ownerEmail } from "./client";
import { sendEmail } from "./send";
import { retrySubject } from "./subjects";
import { ownerEmailKey } from "./sendCalculationEmails";

const RESEND_REMEMBERS_MS = 24 * 60 * 60 * 1000;
export const canSendRetry = () => Boolean(process.env.RESEND_API_KEY && ownerEmail());
export const sendRetryEmail = async (lead: WaitingLead, signal: () => AbortSignal): Promise<boolean> => {
  const resend = getResend();
  const owner = ownerEmail();
  if (!resend || !owner) return false;
  const summary = summarizeStored(lead);
  const maybeDelivered = Date.now() - Date.parse(lead.created_at) >= RESEND_REMEMBERS_MS;
  const subject = retrySubject(summary, maybeDelivered);
  return sendEmail(
    resend,
    "opožděná kalkulace majiteli",
    { from: calculatorFrom(), to: owner, replyTo: lead.email, subject },
    <CalculationRetryEmail subject={subject} summary={summary} customer={lead.email} note={lead.note ?? undefined} createdAt={lead.created_at} maybeDelivered={maybeDelivered} />,
    { idempotencyKey: ownerEmailKey(lead.id), signal, replyToOptional: true }
  );
};