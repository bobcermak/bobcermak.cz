import CallOwnerEmail from "@/components/emails/CallOwnerEmail";
import { callPhrase, shortCall } from "@/lib/callSlots";
import { showPhone } from "@/lib/phone";
import { contactFrom, getResend, ownerEmail } from "./client";
import { sendEmail } from "./send";
import { ownerCallSubject } from "./subjects";

export type CallEmailArgs = { id: string; phone: string; date: string; time: string; about: string };
const RESEND_MS = 4_000;
// Only the owner gets an e-mail, the caller sees the confirmation on the screen
export const sendCallEmail = async ({ id, phone, date, time, about }: CallEmailArgs) => {
  const resend = getResend();
  const owner = ownerEmail();
  if (!resend || !owner) {
    console.error("[resend] Chybí klient nebo LEAD_TO_EMAIL, e-mail se neodešle.");
    return false;
  }
  const subject = ownerCallSubject(shortCall(date, time), showPhone(phone));
  return sendEmail(
    resend,
    "hovor majiteli",
    { from: contactFrom(), to: owner, subject },
    <CallOwnerEmail subject={subject} phone={phone} when={callPhrase(date, time)} about={about}/>,
    { idempotencyKey: `message-${id}-owner`, signal: () => AbortSignal.timeout(RESEND_MS) }
  );
};