import type { CallWindow } from "@/types/inquiry";

const DAY_MS = 86_400_000;
const HOLIDAYS = ["1-1", "1-5", "8-5", "5-7", "6-7", "28-9", "28-10", "17-11", "24-12", "25-12", "26-12"];
const DAYS = ["v neděli", "v pondělí", "v úterý", "ve středu", "ve čtvrtek", "v pátek", "v sobotu"];
const HOURS: Record<CallWindow, string> = { odpoledne: "16:00", vecer: "18:00", kdykoliv: "17:00" };
const easterSunday = (year: number) => {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30;
  const e = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - d - (c % 4)) % 7;
  const sum = d + e - 7 * Math.floor((a + 11 * d + 22 * e) / 451) + 114;
  return Date.UTC(year, Math.floor(sum / 31) - 1, (sum % 31) + 1);
};
export const isWorkday = (day: Date) => {
  if ([0, 6].includes(day.getUTCDay()) || HOLIDAYS.includes(`${day.getUTCDate()}-${day.getUTCMonth() + 1}`)) return false;
  const fromEaster = (day.getTime() - easterSunday(day.getUTCFullYear())) / DAY_MS;
  return fromEaster !== -2 && fromEaster !== 1;
};
// The next workday in Prague with an hour inside the window the visitor chose
export const proposeCall = (callWindow: CallWindow, now = new Date()) => {
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Prague" }).format(now);
  let day = new Date(Date.parse(today) + DAY_MS);
  while (!isWorkday(day)) day = new Date(day.getTime() + DAY_MS);
  return `${DAYS[day.getUTCDay()]} ${day.getUTCDate()}. ${day.getUTCMonth() + 1}. v ${HOURS[callWindow]}`;
};
export const proposalText = (callWindow: CallWindow, now?: Date) =>
  `Dobrý den, tady Bob Čermák, děkuju za dotaz z webu. Můžu vám zavolat ${proposeCall(callWindow, now)}? Jestli se to nehodí, napište mi prosím den a hodinu, kdy ano.`;