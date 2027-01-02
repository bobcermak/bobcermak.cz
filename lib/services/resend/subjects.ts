import type { CalculationSummary } from "@/lib/calculationSummary";
import { REPLY_WITHIN_HOURS } from "@/types/lead";

export const calculationSubject = ({ title, headline }: CalculationSummary) => `Vaše kalkulace: ${title}, ${headline}`;
export const ownerCalculationSubject = ({ title, headline }: CalculationSummary) => `Nová kalkulace: ${title}, ${headline}`;
export const retrySubject = ({ title, headline }: CalculationSummary, maybeDelivered: boolean) =>
  `Opožděná kalkulace: ${title}, ${headline}${maybeDelivered ? " (možná už dorazilo)" : ""}`;
export const QUESTION_SUBJECT = `Dotaz dorazil, odpovím do ${REPLY_WITHIN_HOURS} hodin`;
export const ownerCallSubject = (when: string, phone: string) => `Hovor ${when}, ${phone}`;
export const ownerQuestionSubject = (contact: string, promoTag?: string) => `Nový dotaz od ${contact}${promoTag ? ` (${promoTag})` : ""}`;