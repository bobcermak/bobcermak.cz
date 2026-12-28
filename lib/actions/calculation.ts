"use server";

import { clientIp, isFlooding, isTracked, recordAttempt } from "@/lib/antiSpam";
import { asRecord, isBot, isSamePrice, readCalculation } from "@/lib/calculationInput";
import { startDeadline } from "@/lib/deadline";
import { calculate } from "@/lib/pricing";
import { sendCalculationEmails } from "@/lib/services/resend/sendCalculationEmails";
import { markOwnerNotified } from "@/lib/services/supabase/queries/leadRetry";
import { insertCalculation } from "@/lib/services/supabase/queries/leads";
import type { CalculationInput, CalculationState } from "@/types/calculation";
import { CONTACT_EMAIL, CONTACT_PHONE } from "@/types/contact";
import type { FormErrorKind } from "@/types/formState";
import { DISCOUNT_PERCENT } from "@/types/pricing";

const TOTAL_MS = 14_000;
const DB_MS = 4_000;
const RATE_LIMIT_MS = 2_000;
const MARK_MS = 2_000;
const OTHER_CONTACT = `zavolejte na ${CONTACT_PHONE} nebo napište na ${CONTACT_EMAIL}`;
const NOT_SENT = `Odeslání se nepovedlo. Zkuste to prosím znovu, nebo mi ${OTHER_CONTACT}.`;
const NO_DISCOUNT = `Slevu ${DISCOUNT_PERCENT} % nejde uplatnit, vypršela nebo ji nejde ověřit. Tohle je cena bez ní, potvrďte ji prosím.`;
const failed = (kind: FormErrorKind, message: string): CalculationState => ({ status: "failed", kind, message });
// Stores a calculation with the price from the server and mails both sides, the same id never creates anything twice
export const submitCalculation = async (input: CalculationInput): Promise<CalculationState> => {
  const deadline = startDeadline(TOTAL_MS);
  const raw = asRecord(input);
  if (isBot(raw)) {
    console.warn("[calculation] ZAHOZENO - skryté pole nebo čas vyplnění");
    return failed("send", NOT_SENT);
  }
  const ip = await clientIp();
  if (isTracked(ip) && (await isFlooding(ip, deadline(RATE_LIMIT_MS)))) {
    console.warn("[calculation] ZAHOZENO - příliš mnoho pokusů");
    return failed("send", `Moc pokusů po sobě. Zkuste to prosím za chvíli, nebo mi ${OTHER_CONTACT}.`);
  }
  const calculation = readCalculation(raw);
  if (typeof calculation === "string") return failed("form", calculation);
  const { id, selection, price, discountRefused } = calculation;
  if (!isSamePrice(price, raw.seen)) {
    const lost = discountRefused && calculate(selection, { discount: true }).savings.some((saving) => saving.id === "discount");
    return { status: "price", price, ...(lost && { message: NO_DISCOUNT }) };
  }
  const [stored] = await Promise.all([
    insertCalculation(calculation, deadline(DB_MS)),
    isTracked(ip) ? recordAttempt(ip, deadline(RATE_LIMIT_MS)) : undefined,
  ]);
  const { ownerSent, customerSent } = await sendCalculationEmails({ ...calculation, stored, deadline });
  if (stored && ownerSent) await markOwnerNotified(id, deadline(MARK_MS));
  console.info(`[calculation] ${id}: uloženo ${stored}, majitel ${ownerSent}, zákazník ${customerSent}`);
  if (!stored && !ownerSent) return failed("send", NOT_SENT);
  return { status: "sent", confirmationSent: customerSent };
};