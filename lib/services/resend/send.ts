import type { ReactElement } from "react";
import { render } from "@react-email/components";
import type { Resend } from "resend";
import { isProduction } from "@/lib/env";

export type SendPayload = {
  from: string;
  to: string;
  subject: string;
  replyTo?: string;
  bcc?: string;
};
export type SendOptions = { idempotencyKey: string; signal: () => AbortSignal; replyToOptional?: boolean };
const PLAIN_TEXT = { selectors: [{ selector: "table.rows", format: "dataTable" }, { selector: "a.quiet", format: "anchor", options: { ignoreHref: true } }, { selector: "img.title", format: "image", options: { pathRewrite: () => "" } }] };
export let lastSendError = "";
// Outside production every e-mail goes to the owner only, so a trial can never reach a customer
const addressed = (payload: SendPayload): SendPayload | null => {
  if (isProduction()) return payload;
  const owner = process.env.LEAD_TO_EMAIL;
  if (!owner) return null;
  return { from: payload.from, to: owner, subject: `[ZKOUŠKA] ${payload.subject} (pro ${payload.to})` };
};
export const sendEmail = async (
  resend: Resend,
  label: string,
  payload: SendPayload,
  element: ReactElement,
  options?: SendOptions
): Promise<boolean> => {
  const message = addressed(payload);
  if (!message) {
    lastSendError = `${label}: chybí LEAD_TO_EMAIL`;
    console.warn(`[resend] Neodesláno (${label}): chybí LEAD_TO_EMAIL`);
    return false;
  }
  try {
    const [html, text] = await Promise.all([render(element), render(element, { plainText: true, htmlToTextOptions: PLAIN_TEXT })]);
    const request = options && { idempotencyKey: options.idempotencyKey, signal: options.signal() };
    const { data, error } = await resend.emails.send({ ...message, html, text }, request);
    if (options && error?.name === "invalid_idempotent_request") {
      console.info(`[resend] Odesláno už dřív (${label})`);
      return true;
    }
    if (options?.replyToOptional && message.replyTo && error?.name === "validation_error" && error.statusCode !== 403) {
      console.warn(`[resend] Odmítnuto (${label}), zkouším bez adresy pro odpověď: ${error.message}`);
      const plain = { ...options, idempotencyKey: `${options.idempotencyKey}-plain` };
      return sendEmail(resend, label, { ...payload, replyTo: undefined }, element, plain);
    }
    if (error) {
      lastSendError = `${label}: ${error.name} — ${error.message}`;
      console.error(`[resend] Odmítnuto (${label}): ${error.name} — ${error.message}`);
      return false;
    }
    console.info(`[resend] Odesláno (${label}), id ${data?.id}`);
    return true;
  } catch (thrown) {
    lastSendError = `${label}: ${thrown instanceof Error ? thrown.message : String(thrown)}`;
    console.error(`[resend] Selhalo (${label}):`, thrown);
    return false;
  }
};