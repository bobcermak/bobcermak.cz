"use server";

import { asRecord } from "@/lib/calculationInput";
import { startDeadline } from "@/lib/deadline";
import { guardInquiry, OTHER_CONTACT, UUID } from "@/lib/inquiryGuard";
import { normalizePhone } from "@/lib/phone";
import { lastSendError } from "@/lib/services/resend/send";
import { sendContactEmail } from "@/lib/services/resend/sendContactEmail";
import { insertMessage } from "@/lib/services/supabase/queries/messages";
import { getSiteSettings } from "@/lib/services/supabase/queries/siteSettings";
import { MESSAGE_MAX } from "@/types/contact";
import { formFailed, formSent } from "@/types/formState";
import { callWindowOf, EMAIL_MAX, NAME_MAX, type InquiryInput, type InquiryState } from "@/types/inquiry";

const TOTAL_MS = 14_000;
const DB_MS = 4_000;
const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const NOT_SENT = `Dotaz se nepodařilo doručit. Zkuste to prosím znovu, nebo mi ${OTHER_CONTACT}.`;
const text = (value: unknown) => (typeof value === "string" ? value.trim() : "");
// Stores the question and mails it, it counts as sent only when the owner has the e-mail
export const submitContact = async (input: InquiryInput): Promise<InquiryState> => {
  const deadline = startDeadline(TOTAL_MS);
  const raw = asRecord(input);
  const guard = await guardInquiry(raw, deadline, NOT_SENT, "contact");
  if (guard.failed) return guard.failed;
  const id = text(raw.id);
  const name = text(raw.name).slice(0, NAME_MAX);
  const message = text(raw.message);
  const typedPhone = text(raw.phone);
  const email = typedPhone ? "" : text(raw.email);
  const phone = typedPhone ? normalizePhone(typedPhone) : "";
  if (!UUID.test(id)) return formFailed("form", "Obnovte prosím stránku a pošlete dotaz znovu.");
  if (phone === null) return formFailed("form", "Zkontrolujte telefonní číslo.");
  if (!phone && (!EMAIL.test(email) || email.length > EMAIL_MAX)) return formFailed("form", "Doplňte platný e-mail nebo telefon.");
  if (!message) return formFailed("form", "Napište prosím pár vět, s čím můžu pomoct.");
  if (message.length > MESSAGE_MAX) return formFailed("form", `Zkraťte prosím dotaz na ${MESSAGE_MAX} znaků.`);
  const callWindow = phone ? callWindowOf(text(raw.callWindow)).id : undefined;
  const promo = raw.promo === true && (await getSiteSettings()).promoEnabled;
  await Promise.all([
    insertMessage({ id, name, email, phone, callWindow, message }, deadline(DB_MS)),
    guard.record(),
  ]);
  const { ownerSent, confirmationSent } = await sendContactEmail({ id, name, email, phone, callWindow, message, promo });
  if (!ownerSent) return formFailed("send", NOT_SENT);
  if (email && !confirmationSent) console.warn("[contact] Potvrzení neodešlo:", lastSendError);
  return formSent(confirmationSent);
};