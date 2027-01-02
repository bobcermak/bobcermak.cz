import { calculate, itemById, type Price, type Selection } from "@/lib/pricing";
import { NEEDS, type Need, type NeedId } from "@/types/needs";
import { BASES, CARE, INCLUDED_WITH, LANG_ID, LANGS_MAX, OPEN_FUNCTION, PAGES, PRICE_ITEMS, WHOLE_BRAND, type BaseId, type CareId, type ItemGroup, type PaymentId, type PriceItem } from "@/types/pricing";

export type Choice = { need: NeedId; option: number; items: string[]; langs: number; pages: number; care: CareId; payment: PaymentId; rush: boolean };
export type Notice = { text: string; undo?: Choice };
export type Adjusted = { choice: Choice; notice?: Notice };
export type Quote = { kind: "call" } | { kind: "price"; price: Price };
export type StepId = "need" | "items" | "scope" | "send";
export const FRESH_CHOICE: Choice = { need: "byt-videt", option: 1, items: [], langs: 0, pages: PAGES.included, care: "none", payment: "once", rush: false };
const ASSISTANT_ID = "assistant";
const SUBSCRIPTION_OFF = "Předplatné jde jen bez funkcí systému. Platbu jsem přepnul na jednorázovou.";
const RUSH_OFF = "Dodání do 3 týdnů jde jen s balíčkem BYZNYS, u START jsem ho zrušil.";
const EXTRAS: Record<BaseId, string[]> = {
  start: [LANG_ID, "local-seo", "reviews"],
  byznys: PRICE_ITEMS.filter(({ id, group }) => group === "extra" && id !== ASSISTANT_ID).map(({ id }) => id),
  app: [],
  none: ["ai", "local-seo", "reviews"],
};
export const needOf = ({ need }: Pick<Choice, "need">) => NEEDS.find(({ id }) => id === need)!;
export const optionOf = (choice: Pick<Choice, "need" | "option">) => needOf(choice).options[choice.option];
export const optionsOf = (need: Need) => need.options.map((option, index) => ({ option, index })).filter(({ option }) => option.base || option.items);
export const baseOf = (choice: Pick<Choice, "need" | "option">): BaseId => optionOf(choice).base ?? "none";
export const isWebsite = (choice: Choice) => ["start", "byznys"].includes(baseOf(choice));
export const ownItems = (choice: Pick<Choice, "need" | "option">) => optionOf(choice).items ?? [];
const isFunction = (id: string) => itemById(id)?.group === "module";
const chosenOf = (choice: Choice) => [...new Set([...ownItems(choice), ...choice.items])];
export const needsFunction = (choice: Choice) => Boolean(optionOf(choice).system) && !chosenOf(choice).some(isFunction);
// A system without a chosen function counts with the cheapest one, which one it will be is agreed later
const pickedOf = (choice: Choice) => [...chosenOf(choice), ...(needsFunction(choice) ? [OPEN_FUNCTION.id] : [])];
export const hasFunction = (choice: Choice) => pickedOf(choice).some(isFunction);
export const isCall = (choice: Choice) => ownItems(choice).includes(ASSISTANT_ID);
// Items that go with the chosen base, without the one the visitor came for
export const offeredGroups = (choice: Choice): { name: string; group: ItemGroup; items: PriceItem[] }[] => {
  if (choice.need === "kontrola" || isCall(choice)) return [];
  const base = baseOf(choice);
  const ofGroup = (group: ItemGroup) => PRICE_ITEMS.filter((item) => item.group === group);
  const extras = choice.need === "znacka" ? [] : EXTRAS[base].map((id) => itemById(id)!);
  const groups = [
    { name: "Funkce systému", group: "module" as const, items: base === "byznys" ? ofGroup("module") : [] },
    { name: "Doplňky webu", group: "extra" as const, items: extras },
    { name: "Grafika", group: "design" as const, items: ofGroup("design") },
  ];
  const own = ownItems(choice);
  return groups.map((entry) => ({ ...entry, items: entry.items.filter(({ id }) => !own.includes(id)) })).filter(({ items }) => items.length);
};
// Says why an item cannot be added right now
export const blockedReason = (choice: Choice, id: string) => {
  const picked = pickedOf(choice);
  if (id === INCLUDED_WITH.item && INCLUDED_WITH.modules.some((module) => picked.includes(module))) return "Už v ceně";
  if (WHOLE_BRAND.parts.includes(id) && picked.includes(WHOLE_BRAND.item)) return "Už v Celé značce";
  if (id === WHOLE_BRAND.item && ownItems(choice).some((own) => WHOLE_BRAND.parts.includes(own))) return "Zvolte ji v prvním kroku";
  return "";
};
// Keeps the choice valid and says out loud what had to be switched off
export const adjust = (wanted: Choice): Adjusted => {
  const offered = offeredGroups(wanted).flatMap(({ items }) => items.map(({ id }) => id));
  const fitting = { ...wanted, items: [...new Set(wanted.items)].filter((id) => offered.includes(id)) };
  const items = fitting.items.filter((id) => !blockedReason(fitting, id));
  const base = baseOf(wanted);
  const choice: Choice = {
    ...wanted,
    items,
    langs: items.includes(LANG_ID) ? Math.min(LANGS_MAX, Math.max(1, wanted.langs)) : 0,
    pages: base === "start" ? Math.min(wanted.pages, BASES.start.maxPages) : wanted.pages,
  };
  if (!isWebsite(choice)) return { choice: { ...choice, care: "none", payment: "once", rush: false } };
  if (base === "start" && choice.rush) return { choice: { ...choice, rush: false }, notice: { text: RUSH_OFF } };
  if (choice.payment === "once") return { choice };
  if (!hasFunction(choice)) return { choice: { ...choice, rush: false } };
  const fixed = Boolean(optionOf(choice).system) || ownItems(choice).some(isFunction);
  const undo = fixed ? undefined : { ...choice, items: items.filter((id) => !isFunction(id)), rush: false };
  return { choice: { ...choice, payment: "once" }, notice: { text: SUBSCRIPTION_OFF, undo } };
};
const defaultPages = (base: BaseId) => (base === "start" ? BASES.start.maxPages : PAGES.included);
// Keeps everything that still fits the new need
export const switchNeed = (choice: Choice, need: NeedId, option = 0): Adjusted => {
  const base = baseOf({ need, option });
  return adjust({ ...choice, need, option, pages: base === baseOf(choice) ? choice.pages : defaultPages(base) });
};
export const chooseNeed = (choice: Choice, need: NeedId, option = 0) => switchNeed(choice, need, option).choice;
export const toSelection = (choice: Choice): Selection => ({
  base: baseOf(choice),
  pages: isWebsite(choice) ? choice.pages : 1,
  items: pickedOf(choice),
  langs: choice.langs,
  care: choice.care,
  payment: choice.payment,
  rush: choice.rush,
});
export const quoteOf = (choice: Choice, discount: boolean): Quote => {
  if (isCall(choice)) return { kind: "call" };
  return { kind: "price", price: calculate(toSelection(choice), { discount }) };
};
export const stepsOf = (choice: Choice): StepId[] => {
  if (isCall(choice)) return ["need"];
  return ["need", ...(offeredGroups(choice).length ? (["items"] as const) : []), ...(isWebsite(choice) ? (["scope"] as const) : []), "send"];
};
// Reads the choice another page put into the address, unknown values are dropped
export const readPreset = (search: string): Choice | null => {
  const params = new URLSearchParams(search);
  const need = NEEDS.find(({ id }) => id === params.get("chci"));
  if (!need) return null;
  const ids = (params.get("polozky") ?? "").split(",");
  const options = optionsOf(need).map(({ option, index }) => {
    const wanted = [...(option.base ? [option.base] : []), ...(option.items ?? [])];
    return { index, score: wanted.every((id) => ids.includes(id)) ? wanted.length : 0 };
  });
  const best = options.reduce((first, next) => (next.score > first.score ? next : first));
  const start = chooseNeed(FRESH_CHOICE, need.id, best.index);
  return adjust({ ...start, items: ids }).choice;
};
const within = (value: unknown, min: number, max: number, fallback: number) =>
  typeof value === "number" && Number.isInteger(value) && value >= min && value <= max ? value : fallback;
// Turns whatever was kept in the tab into a choice the price list allows
export const readChoice = (raw: unknown): Choice => {
  const kept = (typeof raw === "object" && raw !== null ? raw : {}) as Partial<Record<keyof Choice, unknown>>;
  const need = NEEDS.find(({ id }) => id === kept.need);
  if (!need || !optionsOf(need).some(({ index }) => index === kept.option)) return FRESH_CHOICE;
  const option = kept.option as number;
  const base = baseOf({ need: need.id, option });
  return adjust({
    need: need.id,
    option,
    items: Array.isArray(kept.items) ? kept.items.filter((id) => typeof id === "string") : [],
    langs: within(kept.langs, 0, LANGS_MAX, 0),
    pages: within(kept.pages, PAGES.min, PAGES.max, defaultPages(base)),
    care: typeof kept.care === "string" && Object.hasOwn(CARE, kept.care) ? (kept.care as CareId) : "none",
    payment: kept.payment === "subscription" ? "subscription" : "once",
    rush: kept.rush === true,
  }).choice;
};