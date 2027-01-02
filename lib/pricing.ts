import { BASES, CARE, CORE, DEALS, DISCOUNT_PERCENT, INCLUDED_WITH, LANG_ID, LANGS_MAX, OPEN_FUNCTION, PAGES, PRICE_ITEMS, RUSH_PERCENT, WHOLE_BRAND, YEARLY, type BaseId, type CareId, type Deal, type PaymentId, type PriceItem } from "@/types/pricing";

export type Selection = { base: BaseId; pages: number; items: string[]; langs: number; care: CareId; payment: PaymentId; rush: boolean };
export type PriceLine = { id: string; label: string; price: number; from: boolean; group: PriceItem["group"] | "base" };
export type Saving = { id: string; amount: number };
export const itemById = (id: string) => (id === OPEN_FUNCTION.id ? OPEN_FUNCTION : PRICE_ITEMS.find((item) => item.id === id));
const isDesign = (deal: Deal) => deal.items.every((id) => itemById(id)?.group === "design");
const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);
export const systemFrom = () => BASES.byznys.price + CORE.price + OPEN_FUNCTION.price;
// Says why a selection is not offered, or null when it is fine
export const checkSelection = ({ base, pages, items, langs, care, payment, rush }: Selection): string | null => {
  if (base !== "none" && !Object.hasOwn(BASES, base)) return "Neznámý základ.";
  if (new Set(items).size !== items.length) return "Položka je vybraná dvakrát.";
  const picked = items.map(itemById);
  if (picked.some((item) => !item)) return "Neznámá položka.";
  if (picked.some((item) => item!.quote)) return "Cenu asistenta na míru řeknu po hovoru.";
  if (items.includes(OPEN_FUNCTION.id) && picked.filter((item) => item!.group === "module").length > 1) return "Funkce podle domluvy jde jen bez vybrané funkce.";
  if (!Object.hasOwn(CARE, care)) return "Neznámý plán péče.";
  if (payment !== "once" && payment !== "subscription") return "Neznámý způsob platby.";
  if (!Number.isInteger(langs) || langs < 0 || langs > LANGS_MAX) return `Dalších jazyků může být nejvýš ${LANGS_MAX}.`;
  if (items.includes(LANG_ID) !== langs > 0) return "Vyberte počet dalších jazyků.";
  if (items.includes(WHOLE_BRAND.item) && WHOLE_BRAND.parts.some((part) => items.includes(part)))
    return "Celá značka už logo, vizitky a šablony obsahuje.";
  const website = base === "start" || base === "byznys";
  if (website && (!Number.isInteger(pages) || pages < PAGES.min || pages > BASES[base].maxPages))
    return base === "start" ? "START má nejvýš 3 stránky, víc nabízí BYZNYS." : "Počet stránek je od 1 do 12.";
  for (const item of picked as PriceItem[]) {
    if (item.group === "module" && base !== "byznys") return "Funkce systému jdou jen s balíčkem BYZNYS.";
    if (item.group === "service" && base !== "none") return "Kontrola je samostatná služba.";
    if (item.group !== "extra") continue;
    if (base === "app") return "Doplňky webu k aplikaci nepatří.";
    if (base === "start" && ![LANG_ID, "local-seo", "reviews"].includes(item.id)) return "Tenhle doplněk nabízí až BYZNYS.";
    if (base === "none" && !["ai", "local-seo", "reviews"].includes(item.id)) return "Tenhle doplněk jde jen s novým webem.";
  }
  if (base === "none" && !items.length) return "Vyberte aspoň jednu položku.";
  if (!website && (care !== "none" || rush || payment === "subscription")) return "Péče, spěch a předplatné patří k webu.";
  if (base === "start" && rush) return "Dodání do 3 týdnů jde jen s balíčkem BYZNYS.";
  if (payment === "subscription" && picked.some((item) => item!.group === "module")) return "Předplatné jde jen bez funkcí systému.";
  if (payment === "subscription" && rush) return "Předplatné nejde se spěchem.";
  return null;
};
const priceOf = (selection: Selection) => {
  const { base, pages, items, langs, payment } = selection;
  const lines: PriceLine[] = [];
  if (base !== "none") {
    const price = payment === "subscription" ? 0 : BASES[base].price;
    lines.push({ id: base, label: BASES[base].label, price, from: BASES[base].from, group: "base" });
  }
  if (base === "byznys" && pages > PAGES.included) {
    const big = pages >= PAGES.max;
    lines.push({ id: "pages", label: big ? "12 a víc stránek" : "8 až 11 stránek", price: big ? PAGES.fee12 : PAGES.fee8to11, from: big, group: "base" });
  }
  const picked = items.map((id) => itemById(id)!);
  if (picked.some((item) => item.group === "module")) lines.push({ ...CORE, from: false, group: "module" });
  const free = items.some((id) => INCLUDED_WITH.modules.includes(id));
  picked.forEach((item) => {
    const price = item.id === LANG_ID ? item.price * langs : free && item.id === INCLUDED_WITH.item ? 0 : item.price;
    lines.push({ id: item.id, label: item.label, price, from: Boolean(item.from), group: item.group });
  });
  return lines;
};
// Every deal saves what its items cost on their own, a language counts once
const worth = (deal: Deal, lines: PriceLine[]) => {
  const prices = deal.items.map((id) => {
    const line = lines.find((entry) => entry.id === id);
    if (!line) return null;
    return id === LANG_ID ? itemById(id)!.price : line.price;
  });
  return prices.some((price) => price === null) ? 0 : sum(prices as number[]) - deal.price;
};
const bestDeals = (deals: Deal[], lines: PriceLine[], used: string[] = []): { deal: Deal; amount: number }[] => {
  const [deal, ...rest] = deals;
  if (!deal) return [];
  const without = bestDeals(rest, lines, used);
  const amount = worth(deal, lines);
  if (amount <= 0 || deal.items.some((id) => used.includes(id))) return without;
  const taken = [{ deal, amount }, ...bestDeals(rest, lines, [...used, ...deal.items])];
  return sum(taken.map((entry) => entry.amount)) > sum(without.map((entry) => entry.amount)) ? taken : without;
};
// Savings, rush and the discount on top of the lines, for one set of allowed deals
const settle = (lines: PriceLine[], deals: Deal[], rush: boolean, discount: boolean) => {
  const chosen = bestDeals(deals, lines);
  const savings: Saving[] = chosen.map(({ deal, amount }) => ({ id: deal.id, amount }));
  const rushable = sum(lines.filter((line) => line.group !== "design").map((line) => line.price));
  const off = sum(chosen.filter(({ deal }) => !isDesign(deal)).map((entry) => entry.amount));
  const rushFee = rush ? Math.round(((rushable - off) * RUSH_PERCENT) / 10000) * 100 : 0;
  let oneTime = sum(lines.map((line) => line.price)) - sum(savings.map((saving) => saving.amount)) + rushFee;
  if (discount) {
    const reduced = Math.floor((oneTime * (100 - DISCOUNT_PERCENT)) / 1000) * 10;
    if (reduced < oneTime) savings.push({ id: "discount", amount: oneTime - reduced });
    oneTime = reduced;
  }
  return { savings, rushFee, oneTime, industry: chosen.some(({ deal }) => deal.industry) };
};
// The one calculation shared by the browser and the server
export const calculate = (selection: Selection, { discount = false } = {}) => {
  const refused = checkSelection(selection);
  if (refused) throw new Error(refused);
  const { base, items, care, payment, rush } = selection;
  const subscribed = payment === "subscription";
  const lines = priceOf(selection);
  const allowed = DEALS.filter((deal) => !deal.industry || (base === "byznys" && !subscribed));
  let result = settle(lines, allowed, rush, false);
  if (discount) {
    if (!result.industry) result = settle(lines, allowed, rush, true);
    else {
      const reduced = settle(lines, allowed.filter((deal) => !deal.industry), rush, true);
      if (reduced.oneTime < result.oneTime) result = reduced;
    }
  }
  const system = items.some((id) => itemById(id)!.group === "module");
  const website = base === "start" || base === "byznys";
  const yearly = base === "app" ? null : !website || subscribed ? 0 : system ? YEARLY.system : YEARLY.web;
  const monthly = (subscribed && website ? BASES[base].subscription : 0) + CARE[care].monthly;
  return {
    lines,
    savings: result.savings,
    rushFee: result.rushFee,
    oneTime: result.oneTime,
    yearly,
    monthly,
    firstYear: yearly === null ? null : result.oneTime + yearly + monthly * 12,
    from: lines.some((line) => line.from),
  };
};
export type Price = ReturnType<typeof calculate>;