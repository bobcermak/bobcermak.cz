import { randomUUID } from "node:crypto";
import ContactCustomerEmail from "@/components/emails/ContactCustomerEmail";
import ContactOwnerEmail from "@/components/emails/ContactOwnerEmail";
import { contactFrom, getResend, ownerEmail } from "./client";
import { sendEmail } from "./send";
import { ownerQuestionSubject, QUESTION_SUBJECT } from "./subjects";
import { getSiteSettings } from "@/lib/services/supabase/queries/siteSettings";

export type ContactEmailArgs = {
  name: string;
  email: string;
  topic: string;
  message: string;
  promo?: boolean;
};
const RESEND_MS = 4_000;
// Mails the owner first, the customer gets a confirmation only when the owner has the question
export const sendContactEmail = async ({ name, email, topic, message, promo }: ContactEmailArgs) => {
  const resend = getResend();
  const owner = ownerEmail();
  if (!resend || !owner) {
    console.error("[resend] Chybí klient nebo LEAD_TO_EMAIL, e-mail se neodešle.");
    return { ownerSent: false, confirmationSent: false };
  }
  const settings = promo ? await getSiteSettings() : null;
  const id = randomUUID();
  const options = (side: "owner" | "customer") => ({ idempotencyKey: `message-${id}-${side}`, signal: () => AbortSignal.timeout(RESEND_MS) });
  const ownerSubject = ownerQuestionSubject(email, settings?.promoSubjectTag);
  const ownerSent = await sendEmail(
    resend,
    "dotaz majiteli",
    { from: contactFrom(), to: owner, replyTo: email, subject: ownerSubject },
    <ContactOwnerEmail subject={ownerSubject} customer={email} name={name} topic={topic} message={message} promoLabel={settings?.promoClaimLabel} />,
    { ...options("owner"), replyToOptional: true }
  );
  if (!ownerSent) return { ownerSent, confirmationSent: false };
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