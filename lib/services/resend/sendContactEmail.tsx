import ContactCustomerEmail from "@/components/emails/ContactCustomerEmail";
import ContactOwnerEmail from "@/components/emails/ContactOwnerEmail";
import { contactFrom, getResend, ownerEmail } from "./client";
import { sendEmail } from "./send";
import { ownerQuestionSubject, QUESTION_SUBJECT } from "./subjects";
import { getSiteSettings } from "@/lib/services/supabase/queries/siteSettings";
import { proposalText } from "@/lib/callProposal";
import { showPhone } from "@/lib/phone";
import { callWindowOf, type CallWindow } from "@/types/inquiry";

export type ContactEmailArgs = {
  id: string;
  name: string;
  email: string;
  phone?: string;
  callWindow?: CallWindow;
  message: string;
  promo?: boolean;
};
const RESEND_MS = 4_000;
// Mails the owner first, the customer who left an e-mail gets a confirmation only when the owner has the question
export const sendContactEmail = async ({ id, name, email, phone, callWindow, message, promo }: ContactEmailArgs) => {
  const resend = getResend();
  const owner = ownerEmail();
  if (!resend || !owner) {
    console.error("[resend] Chybí klient nebo LEAD_TO_EMAIL, e-mail se neodešle.");
    return { ownerSent: false, confirmationSent: false };
  }
  const settings = promo ? await getSiteSettings() : null;
  const options = (side: "owner" | "customer") => ({ idempotencyKey: `message-${id}-${side}`, signal: () => AbortSignal.timeout(RESEND_MS) });
  const ownerSubject = ownerQuestionSubject(phone ? showPhone(phone) : email, settings?.promoSubjectTag);
  const ownerSent = await sendEmail(
    resend,
    "dotaz majiteli",
    { from: contactFrom(), to: owner, replyTo: email || undefined, subject: ownerSubject },
    <ContactOwnerEmail
      subject={ownerSubject}
      customer={email}
      phone={phone}
      callTime={phone ? `${callWindowOf(callWindow).label.toLowerCase()}, mezi ${callWindowOf(callWindow).between}` : undefined}
      proposal={phone ? proposalText(callWindowOf(callWindow).id) : undefined}
      name={name}
      message={message}
      promoLabel={settings?.promoClaimLabel}
    />,
    { ...options("owner"), replyToOptional: true }
  );
  if (!ownerSent || !email) return { ownerSent, confirmationSent: false };
  const confirmationSent = await sendEmail(
    resend,
    "potvrzení zprávy",
    { from: contactFrom(), to: email, replyTo: owner, subject: QUESTION_SUBJECT },
    <ContactCustomerEmail
      subject={QUESTION_SUBJECT}
      message={message}
      promo={settings ? { label: settings.promoClaimLabel, note: settings.promoClaimNote } : undefined}
    />,
    options("customer")
  );
  return { ownerSent, confirmationSent };
};