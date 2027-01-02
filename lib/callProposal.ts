import { callPhrase, offeredDays } from "@/lib/callSlots";
import type { CallWindow } from "@/types/inquiry";

const HOURS: Record<CallWindow, string> = { odpoledne: "16:00", vecer: "18:00", kdykoliv: "17:00" };
// The next workday in Prague with an hour inside the window the visitor chose
export const proposeCall = (callWindow: CallWindow, now = new Date()) => {
  return callPhrase(offeredDays(now)[0], HOURS[callWindow]);
};
export const proposalText = (callWindow: CallWindow, now?: Date) =>
  `Dobrý den, tady Bob Čermák, děkuju za dotaz z webu. Můžu vám zavolat ${proposeCall(callWindow, now)}? Jestli se to nehodí, napište mi prosím den a hodinu, kdy ano.`;