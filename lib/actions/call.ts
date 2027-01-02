"use server";

import { asRecord } from "@/lib/calculationInput";
import { callPhrase, checkSlot } from "@/lib/callSlots";
import { startDeadline } from "@/lib/deadline";
import { guardInquiry, OTHER_CONTACT, UUID } from "@/lib/inquiryGuard";
import { normalizePhone } from "@/lib/phone";
import { sendCallEmail } from "@/lib/services/resend/sendCallEmail";
import { insertMessage } from "@/lib/services/supabase/queries/messages";
import { formFailed, formSent } from "@/types/formState";
import { ABOUT_MAX, type CallInput, type InquiryState } from "@/types/inquiry";

const TOTAL_MS = 14_000;
const DB_MS = 4_000;
const NOT_SENT = `Žádost o hovor se nepodařilo doručit. Zkuste to prosím znovu, nebo mi ${OTHER_CONTACT}.`;
const SLOT_ERRORS = {
  day: "V tenhle den nevolám. Vyberte prosím jiný.",
  past: "Ten den už prošel. Vyberte prosím nový.",
  time: "Volám od 15:00 do 20:00. Posuňte prosím slunce.",
};
const text = (value: unknown) => (typeof value === "string" ? value.trim() : "");
// Stores the wished time and mails it to the owner, it counts as sent only when that e-mail left
export const submitCall = async (input: CallInput): Promise<InquiryState> => {
  const deadline = startDeadline(TOTAL_MS);
  const raw = asRecord(input);
  const guard = await guardInquiry(raw, deadline, NOT_SENT, "call");
  if (guard.failed) return guard.failed;
  const id = text(raw.id);
  const phone = normalizePhone(text(raw.phone));
  const date = text(raw.date);
  const time = text(raw.time);
  const about = text(raw.about).slice(0, ABOUT_MAX);
  if (!UUID.test(id)) return formFailed("form", "Obnovte prosím stránku a pošlete žádost znovu.");
  if (!phone) return formFailed("form", "Zkontrolujte telefonní číslo.");
  const slot = checkSlot(date, time);
  if ("error" in slot) return formFailed("form", SLOT_ERRORS[slot.error]);
  const message = `Chce hovor ${callPhrase(date, time)}.${about ? `\nTéma: ${about}` : ""}`;
  await Promise.all([
    insertMessage({ id, name: "", email: "", phone, callAt: slot.callAt, message }, deadline(DB_MS)),
    guard.record(),
  ]);
  const ownerSent = await sendCallEmail({ id, phone, date, time, about });
  return ownerSent ? formSent(false) : formFailed("send", NOT_SENT);
};