import { createHmac, timingSafeEqual } from "node:crypto";

const VALID_MS = 30 * 24 * 60 * 60 * 1000;
const CODE = /^(\d{13})\.([A-Za-z0-9_-]{43})$/;
const sign = (time: string, secret: string) => createHmac("sha256", secret).update(`discount:${time}`).digest("base64url");
export const issueDiscount = (foundAt = Date.now()): string | null => {
  const secret = process.env.DISCOUNT_SECRET;
  return secret ? `${foundAt}.${sign(String(foundAt), secret)}` : null;
};
export const readDiscount = (code: unknown, now = Date.now()): string | null => {
  const secret = process.env.DISCOUNT_SECRET;
  const parts = typeof code === "string" ? CODE.exec(code) : null;
  if (!secret || !parts) return null;
  const [, time, signature] = parts;
  if (!timingSafeEqual(Buffer.from(signature), Buffer.from(sign(time, secret)))) return null;
  return now - Number(time) <= VALID_MS ? new Date(Number(time)).toISOString() : null;
};