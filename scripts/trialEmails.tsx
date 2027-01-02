import { offeredDays } from "@/lib/callSlots";
import { startDeadline } from "@/lib/deadline";
import { calculate, type Selection } from "@/lib/pricing";
import { sendCallEmail } from "@/lib/services/resend/sendCallEmail";
import { sendCalculationEmails } from "@/lib/services/resend/sendCalculationEmails";
import { sendContactEmail } from "@/lib/services/resend/sendContactEmail";
import { sendRetryEmail } from "@/lib/services/resend/sendRetryEmail";

// Resend accepts two requests a second, each sample sends at most two
const PAUSE_MS = 1_500;
const email = "ukazka@example.com";
const oneTime: Selection = { base: "byznys", pages: 7, items: ["lang"], langs: 1, care: "none", payment: "once", rush: false };
const subscription: Selection = { base: "start", pages: 3, items: [], langs: 0, care: "none", payment: "subscription", rush: false };
const calculation = (selection: Selection, stored: boolean) =>
  sendCalculationEmails({ id: crypto.randomUUID(), email, note: "Ukázková poznámka: web je na adrese ukazka.cz.", selection, price: calculate(selection), stored, deadline: startDeadline(15_000) });
const question = (promo: boolean) =>
  sendContactEmail({ id: crypto.randomUUID(), name: "Ukázka", email, message: "Ukázková zpráva: potřebujeme rezervace na web.\nDá se to do jara?", promo });
const late = () =>
  sendRetryEmail(
    {
      id: crypto.randomUUID(),
      email,
      project_type: "byznys",
      extras: ["lang"],
      langs: 1,
      pages: 7,
      one_time: 35_800,
      monthly: 0,
      yearly_price: 6_000,
      price_from: false,
      care: "none",
      payment: "once",
      rush: false,
      discount_found_at: null,
      savings: [],
      note: "Ukázková poznámka: web je na adrese ukazka.cz.",
      created_at: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
    },
    () => AbortSignal.timeout(10_000)
  );
const SAMPLES: [string, () => Promise<unknown>][] = [
  ["kalkulace", () => calculation(oneTime, true)],
  ["předplatné a neuložená kalkulace", () => calculation(subscription, false)],
  ["opožděná kalkulace", late],
  ["žádost o hovor", () => sendCallEmail({ id: crypto.randomUUID(), phone: "+420777123456", date: offeredDays()[0], time: "17:00", about: "Web pro kavárnu" })],
  ["dotaz", () => question(false)],
  ["dotaz s akcí", () => question(true)],
];
export const sendTrialEmails = async () => {
  for (const [name, send] of SAMPLES) {
    console.info(`[zkouška] ${name}`);
    await send();
    await new Promise((resolve) => setTimeout(resolve, PAUSE_MS));
  }
};