const DAY_MS = 86_400_000;
const OFFERED_DAYS = 5;
const AHEAD_DAYS = 14;
const HOLIDAYS = ["1-1", "1-5", "8-5", "5-7", "6-7", "28-9", "28-10", "17-11", "24-12", "25-12", "26-12"];
const IN_DAYS = ["v neděli", "v pondělí", "v úterý", "ve středu", "ve čtvrtek", "v pátek", "v sobotu"];
export const DAY_NAMES = ["neděle", "pondělí", "úterý", "středa", "čtvrtek", "pátek", "sobota"];
export const SHORT_DAYS = ["ne", "po", "út", "st", "čt", "pá", "so"];
export const CALL_TIMES = Array.from({ length: 11 }, (_, index) => `${15 + (index >> 1)}:${index % 2 ? "30" : "00"}`);
export const DEFAULT_TIME = "17:00";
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
const PRAGUE = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Prague", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
const pragueParts = (moment: number) => {
  const part = Object.fromEntries(PRAGUE.formatToParts(moment).map(({ type, value }) => [type, value]));
  return { date: `${part.year}-${part.month}-${part.day}`, time: `${part.hour}:${part.minute}` };
};
// Midnight UTC of the calendar day it is in Prague
export const pragueToday = (now = new Date()) => new Date(Date.parse(pragueParts(now.getTime()).date));
const isoDay = (day: Date) => day.toISOString().slice(0, 10);
// The nearest workdays from tomorrow on, as the visitor sees them
export const offeredDays = (now = new Date()) => {
  const days: string[] = [];
  for (let day = pragueToday(now).getTime() + DAY_MS; days.length < OFFERED_DAYS; day += DAY_MS) {
    if (isWorkday(new Date(day))) days.push(isoDay(new Date(day)));
  }
  return days;
};
export const dayOf = (date: string) => {
  const day = new Date(`${date}T00:00:00Z`);
  return { day: day.getUTCDate(), month: day.getUTCMonth() + 1, weekday: day.getUTCDay() };
};
export const callPhrase = (date: string, time: string) => {
  const { day, month, weekday } = dayOf(date);
  return `${IN_DAYS[weekday]} ${day}. ${month}. v ${time}`;
};
export const shortCall = (date: string, time: string) => {
  const { day, month, weekday } = dayOf(date);
  return `${SHORT_DAYS[weekday]} ${day}. ${month}. v ${time}`;
};
const pragueInstant = (date: string, time: string) => {
  const guess = Date.parse(`${date}T${time}:00Z`);
  const seen = pragueParts(guess);
  return new Date(guess - (Date.parse(`${seen.date}T${seen.time}:00Z`) - guess)).toISOString();
};
export type SlotCheck = { callAt: string } | { error: "day" | "past" | "time" };
// A workday within a fortnight and a half hour between 15:00 and 20:00, Prague time
export const checkSlot = (date: string, time: string, now = new Date()): SlotCheck => {
  const day = new Date(/^\d{4}-\d{2}-\d{2}$/.test(date) ? `${date}T00:00:00Z` : "");
  if (Number.isNaN(day.getTime()) || isoDay(day) !== date) return { error: "day" };
  const ahead = (day.getTime() - pragueToday(now).getTime()) / DAY_MS;
  if (ahead < 1) return { error: "past" };
  if (ahead > AHEAD_DAYS || !isWorkday(day)) return { error: "day" };
  if (!CALL_TIMES.includes(time)) return { error: "time" };
  return { callAt: pragueInstant(date, time) };
};