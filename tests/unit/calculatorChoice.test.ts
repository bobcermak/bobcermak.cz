import { describe, expect, it } from "vitest";
import {
  adjust, blockedReason, chooseNeed, FRESH_CHOICE, isCall, offeredGroups, optionsOf, quoteOf, readChoice, readPreset, needsFunction, stepsOf, toSelection, type Choice,
} from "@/lib/calculatorChoice";
import { calculatorHref } from "@/lib/needs";
import { calculate, checkSelection } from "@/lib/pricing";
import { priceView } from "@/lib/priceView";
import { NEEDS, type NeedId } from "@/types/needs";

const choose = (need: NeedId, option = 0, part: Partial<Choice> = {}): Choice => ({ ...chooseNeed(FRESH_CHOICE, need, option), ...part });
const byznys = choose("byt-videt", 1);
const idsOf = (choice: Choice) => offeredGroups(choice).flatMap(({ items }) => items.map(({ id }) => id));
const preset = (address: string) => readPreset(new URL(address, "https://bobcermak.cz").search);

describe("AC-001.7 a system without a function", () => {
  it("costs from 45 700 until a function is chosen, then exactly 45 700", () => {
    const system = choose("system");
    expect(needsFunction(system)).toBe(true);
    expect(toSelection(system).items).toEqual(["function-open"]);
    expect(checkSelection(toSelection(system))).toBeNull();
    expect(checkSelection({ ...toSelection(system), items: ["function-open", "inquiry"] })).toContain("podle domluvy");
    expect(idsOf(system)).not.toContain("function-open");
    expect(adjust({ ...system, payment: "subscription" }).choice.payment).toBe("once");
    const view = priceView(system, quoteOf(system, false));
    expect(view).toMatchObject({ amount: 45700, from: true, note: expect.stringContaining("vyberete funkci") });
    expect(view.rows.at(-1)).toMatchObject({ label: "Funkce podle domluvy", value: "od 7 900 Kč" });
    expect(calculate(toSelection(system))).toMatchObject({ oneTime: 45700, yearly: 12000, from: true });
    const withInquiries = adjust({ ...system, items: ["inquiry"] }).choice;
    expect(needsFunction(withInquiries)).toBe(false);
    expect(toSelection(withInquiries).items).toEqual(["inquiry"]);
    expect(priceView(withInquiries, quoteOf(withInquiries, false))).toMatchObject({ amount: 45700, from: false });
  });
});

describe("AC-001.5 what goes with the chosen base", () => {
  const expected: [NeedId, number, string[]][] = [
    ["byt-videt", 0, ["lang", "local-seo", "reviews", "logo"]],
    ["byt-videt", 1, ["res-services", "res-accommodation", "menu", "lang", "ai", "logo"]],
    ["system", 0, ["inquiry", "configurator", "blog", "cards"]],
    ["prodavat", 0, ["eshop", "accounts", "newsletter", "qr-stand"]],
    ["aplikace", 0, ["logo", "cards"]],
    ["znacka", 0, ["cards", "flyer"]],
    ["zlepsit-web", 0, ["ai", "local-seo", "logo"]],
    ["ai", 0, ["local-seo", "reviews", "logo"]],
  ];
  it.each(expected)("%s %i offers what the price list allows", (need, option, some) => {
    const choice = choose(need, option);
    const offered = idsOf(choice);
    expect(offered).toEqual(expect.arrayContaining(some));
    for (const id of offered) {
      if (blockedReason(choice, id)) continue;
      const next = adjust({ ...choice, items: [id], langs: id === "lang" ? 1 : 0 }).choice;
      expect(checkSelection(toSelection(next)), id).toBeNull();
      expect(toSelection(next).items).toContain(id);
    }
  });

  it("START offers no functions and nobody gets the assistant, the check or the item chosen in the first step", () => {
    expect(offeredGroups(choose("byt-videt")).map(({ name }) => name)).toEqual(["Doplňky webu", "Grafika"]);
    for (const { id } of NEEDS) expect(idsOf(choose(id))).not.toEqual(expect.arrayContaining(["assistant"]));
    expect(idsOf(choose("prodavat"))).not.toContain("vouchers");
    expect(offeredGroups(choose("kontrola"))).toEqual([]);
  });

  it("keeps what still fits when the need changes", () => {
    const items = { ...byznys, items: ["res-services", "lang", "logo"], langs: 2 };
    expect(chooseNeed(items, "byt-videt", 0)).toMatchObject({ items: ["lang", "logo"], langs: 2, pages: 3 });
    expect(chooseNeed(items, "zlepsit-web", 0)).toMatchObject({ items: ["logo"], langs: 0 });
  });

  it.each([["payments", ["vouchers"], "Už v ceně"], ["logo", ["brand"], "Už v Celé značce"]])("explains why %s cannot be added", (id, items, reason) => {
    expect(blockedReason({ ...byznys, items }, id)).toBe(reason);
    expect(adjust({ ...byznys, items: [...items, id] }).choice.items).toEqual(items);
  });
});

describe("steps", () => {
  it.each<[NeedId, number, string[]]>([
    ["byt-videt", 0, ["need", "items", "scope", "send"]],
    ["system", 0, ["need", "items", "scope", "send"]],
    ["znacka", 0, ["need", "items", "send"]],
    ["kontrola", 0, ["need", "send"]],
    ["ai", 1, ["need"]],
  ])("%s %i", (need, option, steps) => {
    expect(stepsOf(choose(need, option))).toEqual(steps);
  });

  it("the assistant has no price, only a call", () => {
    const assistant = choose("ai", 1);
    expect(isCall(assistant)).toBe(true);
    expect(quoteOf(assistant, false)).toEqual({ kind: "call" });
    expect(priceView(assistant, quoteOf(assistant, false)).amount).toBeNull();
  });
});

describe("AC-001.9 choices that exclude each other", () => {
  const subscription: Choice = { ...byznys, payment: "subscription" };

  it("switches the subscription off with a message and can be taken back", () => {
    const { choice, notice } = adjust({ ...subscription, items: ["res-services"] });
    expect(choice).toMatchObject({ payment: "once", items: ["res-services"] });
    expect(notice?.text).toContain("bez funkcí systému");
    expect(notice?.undo).toMatchObject({ payment: "subscription", items: [] });
    expect(adjust(notice!.undo!).notice).toBeUndefined();
  });

  it("offers no way back when the function is the chosen need", () => {
    const { choice, notice } = adjust({ ...choose("prodavat"), payment: "subscription" });
    expect(choice.payment).toBe("once");
    expect(notice).toMatchObject({ text: expect.any(String), undo: undefined });
  });

  it("switches the rush off with START", () => {
    const { choice, notice } = adjust({ ...choose("byt-videt"), rush: true });
    expect(choice.rush).toBe(false);
    expect(notice?.text).toContain("START");
  });

  it("drops the scope, the care and the payment without a website", () => {
    expect(chooseNeed({ ...byznys, rush: true, care: "pece" }, "znacka", 0)).toMatchObject({ rush: false, care: "none", payment: "once" });
  });

  it("never gives the server a choice it refuses", () => {
    for (const need of NEEDS)
      optionsOf(need).forEach(({ index }) => {
        for (const payment of ["once", "subscription"] as const)
          for (const rush of [true, false]) {
            const { choice } = adjust({ ...choose(need.id, index), payment, rush, pages: 9, items: ["inquiry", "payments", "vouchers", "lang", "brand", "logo"], langs: 3 });
            if (!isCall(choice)) expect(() => calculate(toSelection(choice)), `${need.id} ${index}`).not.toThrow();
          }
      });
  });
});

describe("the choice carried in the address", () => {
  it("is the one every price button leads to", () => {
    for (const need of NEEDS)
      for (const { option, index } of optionsOf(need)) expect(preset(calculatorHref(need, option))).toMatchObject({ need: need.id, option: index, items: [] });
  });

  it("adds more items and drops what is unknown or does not fit", () => {
    expect(preset("/?chci=prodavat&polozky=byznys,eshop,lang,logo,nesmysl#kalkulacka")).toMatchObject({ need: "prodavat", option: 1, items: ["lang", "logo"], langs: 1 });
    expect(preset("/?chci=byt-videt&polozky=start,res-services")).toMatchObject({ option: 0, items: [], pages: 3 });
    expect(preset("/?chci=system&polozky=byznys,inquiry")).toMatchObject({ need: "system", items: ["inquiry"] });
    expect(preset("/?chci=kontrola&polozky=check-system")).toMatchObject({ need: "kontrola", option: 1 });
  });

  it.each(["/", "/?chci=toString", "/?chci=&polozky=eshop", "/?sleva=5"])("leaves the choice alone with %s", (address) => {
    expect(preset(address)).toBeNull();
  });
});

describe("the choice kept in the tab", () => {
  it("comes back as it was", () => {
    const choice = adjust({ ...byznys, items: ["lang", "res-services"], langs: 3, pages: 9, care: "obsah", rush: true }).choice;
    expect(readChoice(JSON.parse(JSON.stringify(choice)))).toEqual(choice);
  });

  it("loses only what the price list no longer has", () => {
    expect(readChoice({ ...byznys, items: ["lang", "zrusena"], langs: 1 })).toMatchObject({ need: "byt-videt", option: 1, items: ["lang"] });
  });

  it.each([null, 5, "x", {}, { need: "x" }, { ...byznys, option: 7 }, { ...byznys, items: "lang" }, { ...byznys, pages: "9" }, { ...byznys, care: "constructor" }])("falls back with %o", (raw) => {
    const choice = readChoice(raw);
    expect(() => calculate(toSelection(choice))).not.toThrow();
  });
});

describe("the price on the screen", () => {
  it("shows one-time, yearly, monthly and the first year without empty rows", () => {
    const choice: Choice = { ...byznys, care: "pece" };
    const view = priceView(choice, quoteOf(choice, false));
    expect(view).toMatchObject({ lead: "Jednorázově", amount: 29900 });
    expect(view.totals.map(({ short, value }) => [short, value])).toEqual([["Ročně", "6 000 Kč"], ["Měsíčně", "2 490 Kč"], ["První rok", "65 780 Kč"]]);
    const logo = choose("znacka");
    expect(priceView(logo, quoteOf(logo, false))).toMatchObject({ amount: 6900, totals: [], rows: [] });
  });

  it("is led by the monthly price when nothing is paid at once", () => {
    const choice: Choice = { ...byznys, payment: "subscription" };
    const view = priceView(choice, quoteOf(choice, false));
    expect(view).toMatchObject({ lead: "Měsíčně", amount: 1990 });
    expect(view.totals.map(({ short }) => short)).toEqual(["První rok"]);
  });

  it("lists what was saved", () => {
    const choice = adjust({ ...byznys, items: ["res-services", "reviews"] }).choice;
    expect(priceView(choice, quoteOf(choice, false)).rows).toContainEqual({ label: "Balíček Služby", value: "-4 700 Kč", saving: true });
    expect(priceView(byznys, quoteOf(byznys, true)).rows).toContainEqual({ label: "Sleva 5 %", value: "-1 500 Kč", saving: true });
  });
});