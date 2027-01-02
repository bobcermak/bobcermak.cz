import { DISCOUNT_CODE, DISCOUNT_STORAGE_KEY, DISCOUNT_VALID_MS } from "@/types/discount";

const ANSWER_WAIT_MS = 10_000;
export const DISCOUNT_EVENT = "bc-discount";
let kept: string | null = null;
const isValid = (code: string, now: number) => {
  const time = DISCOUNT_CODE.exec(code)?.[1];
  return !!time && now - Number(time) <= DISCOUNT_VALID_MS;
};
// Asks the server for a signed code, a stuck request is cancelled so it never holds up the forms
export const findDiscount = async (): Promise<string | null> => {
  try {
    const answer = await fetch("/api/discount", { method: "POST", signal: AbortSignal.timeout(ANSWER_WAIT_MS) });
    const code: unknown = answer.ok ? (await answer.json()).code : null;
    return typeof code === "string" && isValid(code, Date.now()) ? code : null;
  } catch {
    return null;
  }
};
export const saveDiscount = (code: string) => {
  kept = code;
  try {
    localStorage.setItem(DISCOUNT_STORAGE_KEY, code);
  } catch {
  }
  globalThis.dispatchEvent?.(new Event(DISCOUNT_EVENT));
};
// Returns the discount found on this device, an expired or damaged one is forgotten
export const readSavedDiscount = (now = Date.now()): string | null => {
  let code = kept;
  try {
    code = localStorage.getItem(DISCOUNT_STORAGE_KEY) ?? kept;
  } catch {
  }
  if (!code) return null;
  if (isValid(code, now)) return code;
  kept = null;
  try {
    localStorage.removeItem(DISCOUNT_STORAGE_KEY);
  } catch {
  }
  return null;
};