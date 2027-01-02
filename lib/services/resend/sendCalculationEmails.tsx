import CalculationCustomerEmail from "@/components/emails/CalculationCustomerEmail";
import CalculationOwnerEmail from "@/components/emails/CalculationOwnerEmail";
import type { Calculation } from "@/lib/calculationInput";
import { summarize } from "@/lib/calculationSummary";
import type { Deadline } from "@/lib/deadline";
import { calculatorFrom, getResend, ownerEmail } from "./client";
import { sendEmail } from "./send";
import { calculationSubject, ownerCalculationSubject } from "./subjects";

const RESEND_MS = 4_000;
export const ownerEmailKey = (id: string) => `lead-${id}-owner`;
type CalculationEmailArgs = Omit<Calculation, "discountRefused"> & { stored: boolean; deadline: Deadline };
// Mails both sides at once; a calculation that is not stored goes to the customer only after the owner has it
export const sendCalculationEmails = async ({ id, email, note, selection, price, discountFoundAt, stored, deadline }: CalculationEmailArgs) => {
  const resend = getResend();
  const owner = ownerEmail();
  if (!resend || !owner) {
    console.error("[resend] Chybí klient nebo LEAD_TO_EMAIL, e-maily se neodešlou.");
    return { ownerSent: false, customerSent: false };
  }
  const summary = summarize(selection, price, discountFoundAt);
  const signal = () => deadline(RESEND_MS);
  const ownerSubject = ownerCalculationSubject(summary);
  const customerSubject = calculationSubject(summary);
  const notice = stored
    ? undefined
    : { label: "Neuložená poptávka", text: "Uložení se nepotvrdilo, poptávka v databázi možná není. Všechno, co zákazník poslal, je v tomto e-mailu." };
  const toOwner = () =>
    sendEmail(
      resend,
      "kalkulace majiteli",
      { from: calculatorFrom(), to: owner, replyTo: email, subject: ownerSubject },
      <CalculationOwnerEmail subject={ownerSubject} summary={summary} customer={email} note={note} notice={notice} />,
      { idempotencyKey: ownerEmailKey(id), signal, replyToOptional: true }
    );
  const toCustomer = () =>
    sendEmail(
      resend,
      "potvrzení kalkulace",
      { from: calculatorFrom(), to: email, replyTo: owner, subject: customerSubject },
      <CalculationCustomerEmail subject={customerSubject} summary={summary} note={note} replyTo={owner} discounted={Boolean(discountFoundAt)} />,
      { idempotencyKey: `lead-${id}-customer`, signal }
    );
  if (stored) {
    const [ownerSent, customerSent] = await Promise.all([toOwner(), toCustomer()]);
    return { ownerSent, customerSent };
  }
  const ownerSent = await toOwner();
  return { ownerSent, customerSent: ownerSent && (await toCustomer()) };
};