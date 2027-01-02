import { readDiscount } from "@/lib/discount";
import { calculate, checkSelection, type Price, type Selection } from "@/lib/pricing";
import { NOTE_MAX, type SeenPrice } from "@/types/calculation";
import { MIN_FILL_MS } from "@/types/lead";
import { LANGS_MAX, type BaseId, type CareId, type PaymentId } from "@/types/pricing";

type Raw = Record<string, unknown>;
export type Calculation = { id: string; email: string; note?: string; selection: Selection; price: Price; discountFoundAt?: string; discountRefused: boolean };
const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const EMAIL_MAX = 200;
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
const isRecord = (value: unknown): value is Raw => typeof value === "object" && value !== null && !Array.isArray(value);
export const asRecord = (value: unknown): Raw => (isRecord(value) ? value : {});
export const isBot = ({ company, elapsedMs }: Raw) => Boolean(company) || typeof elapsedMs !== "number" || !(elapsedMs >= MIN_FILL_MS);
const readSelection = (value: unknown): Selection | null => {
  const { base, pages, items, langs, care, payment, rush } = asRecord(value);
  const texts = [base, care, payment].every((entry) => typeof entry === "string");
  if (!texts || !Array.isArray(items) || !items.every((item) => typeof item === "string")) return null;
  if (typeof langs !== "number" || langs > LANGS_MAX || typeof rush !== "boolean") return null;
  const website = base === "start" || base === "byznys";
  return { base: base as BaseId, pages: website ? Number(pages) : 1, items, langs, care: care as CareId, payment: payment as PaymentId, rush };
};
export const isSamePrice = (price: Price, seen: unknown) => {
  const shown = asRecord(seen);
  const keys: (keyof SeenPrice)[] = ["oneTime", "yearly", "monthly", "from"];
  return keys.every((key) => shown[key] === price[key]);
};
// Turns untrusted input into a calculation with the price from the server, or says what is wrong
export const readCalculation = (input: Raw): Calculation | string => {
  const email = typeof input.email === "string" ? input.email.trim() : "";
  if (email.length > EMAIL_MAX || !EMAIL.test(email)) return "Zadejte platný e-mail.";
  if (input.consent !== true) return "Potřebuju váš souhlas se zpracováním údajů.";
  const note = typeof input.note === "string" ? input.note.trim() : "";
  if (note.length > NOTE_MAX) return `Poznámka může mít nejvýš ${NOTE_MAX} znaků.`;
  const id = typeof input.id === "string" ? input.id.toLowerCase() : "";
  if (!UUID.test(id)) return "Kalkulaci se nepovedlo načíst. Obnovte prosím stránku.";
  const selection = readSelection(input.selection);
  const refused = selection ? checkSelection(selection) : "Výběru nerozumím. Obnovte prosím stránku.";
  if (!selection || refused) return refused ?? "";
  const foundAt = readDiscount(input.discount);
  const price = calculate(selection, { discount: Boolean(foundAt) });
  const applied = price.savings.some((saving) => saving.id === "discount");
  return { id, email, note: note || undefined, selection, price, discountFoundAt: applied ? foundAt! : undefined, discountRefused: Boolean(input.discount) && !foundAt };
};