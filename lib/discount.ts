import { createHmac, timingSafeEqual } from "node:crypto";
import { DISCOUNT_CODE, DISCOUNT_VALID_MS } from "@/types/discount";

const sign = (time: string, secret: string) => createHmac("sha256", secret).update(`discount:${time}`).digest("base64url");
export const discountOffered = () => !!process.env.DISCOUNT_SECRET;
export const issueDiscount = (foundAt = Date.now()): string | null => {
  const secret = process.env.DISCOUNT_SECRET;
  return secret ? `${foundAt}.${sign(String(foundAt), secret)}` : null;
};
export const readDiscount = (code: unknown, now = Date.now()): string | null => {
  const secret = process.env.DISCOUNT_SECRET;
  const parts = typeof code === "string" ? DISCOUNT_CODE.exec(code) : null;
  if (!secret || !parts) return null;
  const [, time, signature] = parts;
  if (!timingSafeEqual(Buffer.from(signature), Buffer.from(sign(time, secret)))) return null;
  return now - Number(time) <= DISCOUNT_VALID_MS ? new Date(Number(time)).toISOString() : null;
};