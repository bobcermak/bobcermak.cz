import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { assertLocal, testEnv } from "../support/env.mjs";
import { startFakeServer } from "../support/fakeServer.mjs";
import { issueDiscount, readDiscount } from "@/lib/discount";
import { calculate, type Selection } from "@/lib/pricing";
import type { CalculationInput } from "@/types/calculation";

vi.mock("next/headers", () => ({ headers: async () => new Headers() }));

type Entry = { path: string; body: Record<string, unknown> };
const LEADS = "/rest/v1/leads";
const OWNER = "majitel@example.com";
const CUSTOMER = "zakaznik@example.com";
const DAY = 24 * 60 * 60 * 1000;
const ONCE = "platí jednou na zákazníka";
const web: Selection = { base: "byznys", pages: 8, items: [], langs: 0, care: "none", payment: "once", rush: false };
const bundle: Selection = { ...web, items: ["menu", "print-menu", "qr-stand"] };

let fake: Awaited<ReturnType<typeof startFakeServer>>;
let submitCalculation: typeof import("@/lib/actions/calculation").submitCalculation;
let findDiscount: () => Promise<string | null>;

const entries = async (path: string) => (await fake.requests()).filter((entry: Entry) => entry.path === path) as Entry[];
const row = async () => (await entries(LEADS))[0].body;
const mailTo = async (to: string) => (await entries("/emails")).map(({ body }) => body).find((body) => body.to === to)!;
const seen = (selection: Selection, discount: boolean) => {
  const { oneTime, yearly, monthly, from } = calculate(selection, { discount });
  return { oneTime, yearly, monthly, from };
};
const send = (selection: Selection, code: unknown, discounted: boolean) =>
  submitCalculation({
    id: crypto.randomUUID(), email: CUSTOMER, consent: true, selection, seen: seen(selection, discounted), company: "", elapsedMs: 5000, discount: code,
  } as CalculationInput);
const tamper = (code: string) => {
  const [time, signature] = code.split(".");
  return `${Number(time) + DAY}.${signature}`;
};

beforeAll(async () => {
  fake = await startFakeServer();
  const env = testEnv(fake.url);
  assertLocal(env);
  Object.entries({ ...env, APP_ENV: "production" }).forEach(([name, value]) => vi.stubEnv(name, value));
  ({ submitCalculation } = await import("@/lib/actions/calculation"));
  const { POST } = await import("@/app/api/discount/route");
  findDiscount = async () => (await (await POST()).json()).code;
});

beforeEach(async () => {
  vi.stubEnv("DISCOUNT_SECRET", "test-discount-secret");
  await fake.setMode();
});

afterAll(async () => {
  vi.unstubAllEnvs();
  await fake.close();
});

describe("the discount code", () => {
  it("carries the time it was found and holds for 30 days", () => {
    const found = Date.now() - 29 * DAY;
    const code = issueDiscount(found)!;
    expect(readDiscount(code)).toBe(new Date(found).toISOString());
    expect(readDiscount(code, found + 30 * DAY + 1)).toBeNull();
  });

  it("is refused when changed, signed with another key or made up", () => {
    const code = issueDiscount()!;
    for (const forged of [tamper(code), `${code}x`, code.slice(0, -1), "", "abc", `${Date.now()}.${"a".repeat(43)}`, 5, null, {}])
      expect(readDiscount(forged)).toBeNull();
    vi.stubEnv("DISCOUNT_SECRET", "another-key");
    expect(readDiscount(code)).toBeNull();
  });

  it("is handed out by the server", async () => {
    expect(readDiscount(await findDiscount())).not.toBeNull();
  });

  it("is neither handed out nor accepted without the key", async () => {
    const code = issueDiscount()!;
    vi.stubEnv("DISCOUNT_SECRET", "");
    expect(await findDiscount()).toBeNull();
    expect(readDiscount(code)).toBeNull();
  });
});

describe("AC-024.1 sending a calculation with a discount", () => {
  it("takes 5 % off the one-time price only and tells both sides", async () => {
    const found = Date.now() - 10 * DAY;
    const full = calculate(web);
    const reduced = calculate(web, { discount: true });
    expect(reduced.oneTime).toBeLessThan(full.oneTime);
    expect(await send(web, issueDiscount(found), true)).toEqual({ status: "sent", confirmationSent: true });
    expect(await row()).toMatchObject({
      one_time: reduced.oneTime, yearly_price: full.yearly, monthly: full.monthly,
      savings: [{ id: "discount", amount: full.oneTime - reduced.oneTime }], discount_found_at: new Date(found).toISOString(),
    });
    const owner = String((await mailTo(OWNER)).text);
    expect(owner).toContain("Sleva 5 %");
    expect(owner).toContain("Sleva nalezená");
    expect(owner).toContain(new Date(found).toLocaleDateString("cs-CZ", { timeZone: "Europe/Prague", dateStyle: "medium" }));
    expect(String((await mailTo(CUSTOMER)).text).replace(/\s+/g, " ")).toContain(ONCE);
  });

  it.each<[string, () => unknown]>([
    ["an expired code", () => issueDiscount(Date.now() - 31 * DAY)],
    ["a forged code", () => tamper(issueDiscount()!)],
  ])("asks to confirm the full price with %s", async (_name, code) => {
    const result = await send(web, code(), true);
    expect(result).toEqual({ status: "price", price: calculate(web), message: expect.stringContaining("Slevu 5 %") });
    expect(await fake.requests()).toEqual([]);
  });

  it("stores and mails a confirmed full price without the discount", async () => {
    expect(await send(web, "made-up", false)).toEqual({ status: "sent", confirmationSent: true });
    expect(await row()).not.toHaveProperty("discount_found_at");
    expect(await row()).toMatchObject({ one_time: calculate(web).oneTime, savings: [] });
    expect(String((await mailTo(OWNER)).text)).not.toContain("Sleva");
    expect(String((await mailTo(CUSTOMER)).text).replace(/\s+/g, " ")).not.toContain(ONCE);
  });

  it("takes no discount from a subscription with nothing to pay once", async () => {
    const subscribed: Selection = { ...web, base: "start", pages: 3, payment: "subscription" };
    expect(calculate(subscribed, { discount: true }).savings).toEqual([]);
    expect(await send(subscribed, issueDiscount(), false)).toMatchObject({ status: "sent" });
    expect(await row()).not.toHaveProperty("discount_found_at");
    expect(String((await mailTo(OWNER)).text)).not.toContain("Sleva");
  });

  it("does not blame the discount when it would not apply anyway", async () => {
    const result = await send({ ...bundle }, "made-up", false);
    expect(result).toMatchObject({ status: "sent" });
    const changed = await submitCalculation({
      id: crypto.randomUUID(), email: CUSTOMER, consent: true, selection: bundle, seen: { ...seen(bundle, false), oneTime: 1 }, company: "", elapsedMs: 5000, discount: "made-up",
    });
    expect(changed).toEqual({ status: "price", price: calculate(bundle) });
  });

  it("never adds the discount to an industry bundle and keeps the cheaper one", async () => {
    expect(calculate(bundle, { discount: true }).savings.map(({ id }) => id)).not.toContain("discount");
    expect(await send(bundle, issueDiscount(), true)).toMatchObject({ status: "sent" });
    expect((await row()).savings).toEqual(calculate(bundle).savings.map(({ id, amount }) => ({ id, amount })));
    expect(await row()).not.toHaveProperty("discount_found_at");
    expect(String((await mailTo(CUSTOMER)).text).replace(/\s+/g, " ")).not.toContain(ONCE);
  });
});