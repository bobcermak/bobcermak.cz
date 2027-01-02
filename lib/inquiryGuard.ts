import { clientIp, isFlooding, isTracked, recordAttempt } from "@/lib/antiSpam";
import { isBot } from "@/lib/calculationInput";
import type { startDeadline } from "@/lib/deadline";
import { CONTACT_EMAIL, CONTACT_PHONE } from "@/types/contact";
import { formFailed, type FormState } from "@/types/formState";

export const RATE_LIMIT_MS = 2_000;
export const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const OTHER_CONTACT = `zavolejte na ${CONTACT_PHONE} nebo napište na ${CONTACT_EMAIL}`;
type Guard = { failed: FormState } | { failed?: never; record: () => Promise<unknown> | undefined };
// Turns away robots and floods, a passed attempt is counted by calling record
export const guardInquiry = async (raw: Record<string, unknown>, deadline: ReturnType<typeof startDeadline>, notSent: string, scope: string): Promise<Guard> => {
  if (isBot(raw)) {
    console.warn(`[${scope}] ZAHOZENO - skryté pole nebo čas vyplnění`);
    return { failed: formFailed("send", notSent) };
  }
  const ip = await clientIp();
  if (isTracked(ip) && (await isFlooding(ip, deadline(RATE_LIMIT_MS)))) {
    console.warn(`[${scope}] ZAHOZENO - příliš mnoho pokusů`);
    return { failed: formFailed("send", `Moc pokusů po sobě. Zkuste to prosím za chvíli, nebo mi ${OTHER_CONTACT}.`) };
  }
  return { record: () => (isTracked(ip) ? recordAttempt(ip, deadline(RATE_LIMIT_MS)) : undefined) };
};