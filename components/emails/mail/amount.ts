import { TEXT_IMAGES, type TextImageName } from "./textImages";

export const GLYPH_SIZE = 56;
const KEYS: Record<string, string> = { Kč: "kc", měsíčně: "mesicne" };
const SPACE = 0.28;
const DESKTOP = { size: 56, width: 520 };
const MOBILE = { size: 44, width: 316 };
// Splits an amount to the pictures of its characters, null is a space, undefined means a character without a picture
export const amountGlyphs = (amount: string, tone: "l" | "t") =>
  (amount.match(/měsíčně|od|Kč|\s|./g) ?? []).map((part) => {
    if (/\s/.test(part)) return null;
    const name = `p-${tone}-${KEYS[part] ?? part}`;
    return name in TEXT_IMAGES ? (name as TextImageName) : undefined;
  });
const fit = (amount: string, { size, width }: typeof DESKTOP) => {
  const total = amountGlyphs(amount, "l").reduce((sum, name) => sum + (name ? TEXT_IMAGES[name].width / GLYPH_SIZE : SPACE), 0);
  return Math.floor(Math.min(size, (size * 10) / amount.length, width / total));
};
// Font size at which the amount stays on one line
export const amountSize = (amount: string) => fit(amount, DESKTOP);
export const mobileAmountSize = (amount: string) => fit(amount, MOBILE);