import { describe, expect, it } from "vitest";
import { calculate, checkSelection, systemFrom, type Selection } from "@/lib/pricing";
import { PRICE_ITEMS } from "@/types/pricing";

const pick = (part: Partial<Selection> = {}): Selection => {
  const selection: Selection = { base: "byznys", pages: 4, items: [], langs: 0, care: "none", payment: "once", rush: false, ...part };
  if (selection.langs > 0 && !selection.items.includes("lang")) selection.items = [...selection.items, "lang"];
  return selection;
};
const totals = (selection: Selection, discount = false) => {
  const { oneTime, yearly, monthly, firstYear } = calculate(selection, { discount });
  return [oneTime, yearly, monthly, firstYear];
};
const SERVICES = ["res-services", "reviews"];
const RESTAURANT = ["menu", "print-menu", "qr-stand"];

describe("AC-001.1 control examples", () => {
  it.each([
    ["START", pick({ base: "start", pages: 3 }), [9900, 6000, 0, 15900]],
    ["services with PÉČE", pick({ items: SERVICES, care: "pece" }), [52900, 12000, 2490, 94780]],
    ["accommodation with 2 languages", pick({ items: ["res-accommodation"], langs: 2 }), [68800, 12000, 0, 80800]],
    ["restaurant", pick({ items: RESTAURANT }), [36900, 6000, 0, 42900]],
    ["subscription, launch kit and OBSAH", pick({ items: ["cards", "voucher-design", "qr-stand"], care: "obsah", payment: "subscription" }), [3990, 0, 6480, 81750]],
    ["vouchers in a hurry", pick({ items: ["vouchers"], rush: true }), [69200, 12000, 0, 81200]],
  ])("%s", (_name, selection, expected) => {
    expect(totals(selection)).toEqual(expected);
  });
});

describe("AC-001.2 subscription with a chatbot", () => {
  it("charges the add-on once and the base monthly", () => {
    expect(totals(pick({ items: ["ai"], payment: "subscription" })).slice(0, 3)).toEqual([12900, 0, 1990]);
  });
});

describe("AC-001.3 SEO with reviews", () => {
  it("costs 9 900 together", () => {
    expect(calculate(pick({ items: ["local-seo", "reviews"] })).oneTime - 29900).toBe(9900);
  });

  it("adds no second saving on top of the services bundle", () => {
    const result = calculate(pick({ items: [...SERVICES, "local-seo"] }));
    expect(result.savings).toEqual([{ id: "sluzby", amount: 4700 }]);
  });
});

describe("AC-001.4 payment gateway", () => {
  it.each(["vouchers", "eshop"])("is free with %s", (module) => {
    expect(calculate(pick({ items: [module, "payments"] })).oneTime).toBe(calculate(pick({ items: [module] })).oneTime);
  });

  it("is charged without them", () => {
    expect(calculate(pick({ items: ["inquiry", "payments"] })).oneTime).toBe(29900 + 7900 + 7900 + 7900);
  });
});

describe("AC-001.8 one item in one saving", () => {
  it.each([
    ["restaurant with cards and voucher", pick({ items: [...RESTAURANT, "cards", "voucher-design"] }), 40880],
    ["services with SEO", pick({ items: [...SERVICES, "local-seo"] }), 59800],
    ["accommodation with 2 languages", pick({ items: ["res-accommodation"], langs: 2 }), 68800],
    ["restaurant in a hurry", pick({ items: RESTAURANT, rush: true }), 43300],
  ])("%s", (_name, selection, expected) => {
    expect(calculate(selection).oneTime).toBe(expected);
  });

  it("takes the discount instead of the bundle when it is cheaper", () => {
    const selection = pick({ items: [...RESTAURANT, "res-services", "eshop"] });
    const result = calculate(selection, { discount: true });
    expect([calculate(selection).oneTime, result.oneTime]).toEqual([84600, 83970]);
    expect(result.savings.map((saving) => saving.id)).toEqual(["discount"]);
  });

  it("keeps the bundle when it beats the discount", () => {
    expect(calculate(pick({ items: RESTAURANT }), { discount: true }).oneTime).toBe(36900);
  });

  it("rounds the discounted price down to tens", () => {
    expect(calculate(pick({ base: "none", items: ["logo"] }), { discount: true }).oneTime).toBe(6550);
  });
});

describe("price details", () => {
  it.each([[7, 0, false], [8, 6000, false], [11, 6000, false], [12, 12000, true]])("charges %i pages %i Kč", (pages, fee, from) => {
    const result = calculate(pick({ pages }));
    expect([result.oneTime, result.from]).toEqual([29900 + fee, from]);
  });

  it("marks an application price as from and leaves the yearly price open", () => {
    const result = calculate(pick({ base: "app" }));
    expect(result).toMatchObject({ oneTime: 89000, from: true, yearly: null, firstYear: null });
  });

  it("starts a system at 45 700", () => {
    expect(systemFrom()).toBe(45700);
    expect(calculate(pick({ items: ["inquiry"] })).oneTime).toBe(45700);
  });

  it("shows the base system only once with several modules", () => {
    const result = calculate(pick({ items: ["inquiry", "accounts"] }));
    expect(result.lines.filter((line) => line.id === "core")).toHaveLength(1);
  });
});

describe("selection rules", () => {
  it.each([
    ["a module without BYZNYS", pick({ base: "start", pages: 3, items: ["eshop"] })],
    ["a START with 4 pages", pick({ base: "start", pages: 4 })],
    ["a START in a hurry", pick({ base: "start", pages: 3, rush: true })],
    ["a blog with START", pick({ base: "start", pages: 3, items: ["blog"] })],
    ["a subscription with a module", pick({ items: ["inquiry"], payment: "subscription" })],
    ["a subscription in a hurry", pick({ payment: "subscription", rush: true })],
    ["a subscription of an application", pick({ base: "app", payment: "subscription" })],
    ["care without a website", pick({ base: "none", items: ["logo"], care: "pece" })],
    ["nothing at all", pick({ base: "none" })],
    ["a check with a website", pick({ items: ["check-web"] })],
    ["the whole brand with a logo", pick({ items: ["brand", "logo"] })],
    ["an unknown item", pick({ items: ["meta-ads"] })],
    ["an item twice", pick({ items: ["blog", "blog"] })],
    ["a language without a count", pick({ items: ["lang"] })],
    ["six languages", pick({ langs: 6 })],
    ["thirteen pages", pick({ pages: 13 })],
    ["an item priced after a call", pick({ items: ["assistant"] })],
    ["a forged base", pick({ base: "toString" as Selection["base"] })],
    ["a forged care plan", pick({ care: "constructor" as Selection["care"] })],
  ])("refuses %s", (_name, selection) => {
    expect(checkSelection(selection)).toEqual(expect.any(String));
  });

  it.each([
    ["START with a logo and SEO", pick({ base: "start", pages: 3, items: ["logo", "local-seo"] })],
    ["a chatbot alone", pick({ base: "none", items: ["ai"] })],
    ["an application with graphics", pick({ base: "app", items: ["logo"] })],
    ["a check alone", pick({ base: "none", items: ["check-system"] })],
  ])("accepts %s", (_name, selection) => {
    expect(checkSelection(selection)).toBeNull();
  });

  it("does not calculate a refused selection", () => {
    expect(() => calculate(pick({ base: "start", pages: 9 }))).toThrow();
  });
});

describe("price list", () => {
  it("has unique ids", () => {
    expect(new Set(PRICE_ITEMS.map((item) => item.id)).size).toBe(PRICE_ITEMS.length);
  });
});