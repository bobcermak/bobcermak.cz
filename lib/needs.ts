import { formatCzk } from "./formatCzk";
import { calculate, systemFrom } from "./pricing";
import { CALCULATOR_SECTION_ID } from "@/types/navigation";
import { PRICE_ITEMS, YEARLY } from "@/types/pricing";
import type { Need, NeedOption } from "@/types/needs";

export type OptionPrice = { amount: number; from: boolean };
export const optionPrice = ({ base = "none", items = [], system }: NeedOption): OptionPrice | null => {
  if (system) return { amount: systemFrom(), from: true };
  if (base === "none" && !items.length) return null;
  if (items.some((id) => PRICE_ITEMS.find((item) => item.id === id)?.quote)) return null;
  const price = calculate({ base, pages: 1, items, langs: 0, care: "none", payment: "once", rush: false });
  return { amount: price.oneTime, from: price.from };
};
export const priceText = ({ amount, from }: OptionPrice) => `${from ? "od " : ""}${formatCzk(amount)} Kč`.replaceAll(" ", "\u00a0");
export const optionText = (option: NeedOption) => {
  const price = optionPrice(option);
  return price ? priceText(price) : option.note;
};
export const needFrom = (need: Need) => {
  const amounts = need.options.map(optionPrice).flatMap((price) => (price ? [price.amount] : []));
  return priceText({ amount: Math.min(...amounts), from: true });
};
export const yearlyText = ({ yearly, note }: Need) =>
  yearly ? `Roční správa ${priceText({ amount: YEARLY[yearly], from: yearly === "web" })}, platí se zvlášť` : note;
// Address that will open the calculator with this option chosen
export const calculatorHref = (need: Need, option: NeedOption = need.options[0]) => {
  const picked = [...(option.base ? [option.base] : []), ...(option.items ?? [])];
  return `/?${new URLSearchParams({ chci: need.id })}${picked.length ? `&polozky=${picked.join(",")}` : ""}#${CALCULATOR_SECTION_ID}`;
};