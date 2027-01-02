import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { assertLocal, testEnv } from "../support/env.mjs";
import { startFakeServer } from "../support/fakeServer.mjs";
import { calculate, type Selection } from "@/lib/pricing";
import type { CalculationInput } from "@/types/calculation";
import { CONTACT_EMAIL, CONTACT_PHONE } from "@/types/contact";
import { BASES, PRICING_VERSION } from "@/types/pricing";

vi.mock("next/headers", () => ({ headers: async () => new Headers({ "x-forwarded-for": "203.0.113.7" }) }));

type Entry = { path: string; headers: Record<string, string>; body: Record<string, unknown>; created?: boolean };
type Mail = { to: string; subject: string; text: string; html: string; reply_to: string };
const LEADS = "/rest/v1/leads";
const ID = "6f1c2f6e-0f0e-4d8e-9a53-0d6b0c7e4a11";
const OWNER = "majitel@example.com";
const CUSTOMER = "zakaznik@example.com";
const byznys: Selection = { base: "byznys", pages: 8, items: ["res-services", "reviews"], langs: 0, care: "pece", payment: "once", rush: false };
const seen = (selection: Selection) => {
  const { oneTime, yearly, monthly, from } = calculate(selection);
  return { oneTime, yearly, monthly, from };
};
const input = (part: Partial<CalculationInput> = {}): CalculationInput => {
  const selection = part.selection ?? byznys;
  return { id: ID, email: CUSTOMER, consent: true, selection, seen: seen(selection), company: "", elapsedMs: 5000, ...part };
};
const failed = { status: "failed", kind: "send", message: expect.stringContaining(CONTACT_PHONE) };
const original = BASES.byznys.price;

let fake: Awaited<ReturnType<typeof startFakeServer>>;
let submitCalculation: typeof import("@/lib/actions/calculation").submitCalculation;

const entries = async (path: string) => (await fake.requests()).filter((entry: Entry) => entry.path === path) as Entry[];
const created = async (path: string) => (await entries(path)).filter((entry) => entry.created);
const mailTo = async (to: string) => (await entries("/emails")).map(({ body }) => body as unknown as Mail).find((mail) => mail.to === to)!;
const expectNothing = async () => {
  expect(await entries(LEADS)).toEqual([]);
  expect(await entries("/emails")).toEqual([]);
};
const expectOneOfEach = async () => {
  expect(await created(LEADS)).toHaveLength(1);
  expect((await created("/emails")).map(({ body }) => body.to).sort()).toEqual([OWNER, CUSTOMER]);
};
const timed = async <T>(run: () => Promise<T>) => {
  const start = Date.now();
  return { result: await run(), took: Date.now() - start };
};

beforeAll(async () => {
  fake = await startFakeServer();
  const env = testEnv(fake.url);
  assertLocal(env);
  Object.entries({ ...env, APP_ENV: "production" }).forEach(([name, value]) => vi.stubEnv(name, value));
  ({ submitCalculation } = await import("@/lib/actions/calculation"));
});

beforeEach(async () => {
  BASES.byznys.price = original;
  await fake.setMode();
});

afterAll(async () => {
  vi.unstubAllEnvs();
  await fake.close();
});

describe("a calculation that goes through", () => {
  it("is stored with the choice, the price from the server and the price list version", async () => {
    expect(await submitCalculation(input())).toEqual({ status: "sent", confirmationSent: true });
    const [{ body }] = await created(LEADS);
    expect(body).toEqual({
      id: ID, source: "kalkulacka", status: "new", email: CUSTOMER,
      project_type: "byznys", pages: 8, extras: ["res-services", "reviews"], langs: 0, care: "pece", payment: "once", rush: false,
      yearly: true, one_time: 58900, price_low: 58900, yearly_price: 12000, monthly: 2490, price_from: false, price_label: "58 900 Kč",
      savings: [{ id: "sluzby", amount: 4700 }], pricing_version: PRICING_VERSION,
    });
  });

  it("stores an app without a yearly price and as one page", async () => {
    const selection: Selection = { ...byznys, base: "app", items: [], care: "none" };
    expect(await submitCalculation(input({ selection }))).toMatchObject({ status: "sent" });
    expect((await created(LEADS))[0].body).toMatchObject({ pages: 1, yearly_price: null, price_from: true, price_label: "od 89 000 Kč" });
  });

  it("does not read the site settings", async () => {
    await submitCalculation(input());
    expect(await entries("/rest/v1/site_settings")).toEqual([]);
  });
});

describe("D-050 the note", () => {
  const note = "Web je vasefirma.cz\n<b>hlavně</b> rezervace";

  it("is stored without spaces around it and reaches both e-mails as plain text", async () => {
    expect(await submitCalculation(input({ note: `  ${note}\n ` }))).toEqual({ status: "sent", confirmationSent: true });
    expect((await created(LEADS))[0].body).toMatchObject({ note });
    for (const to of [CUSTOMER, OWNER]) {
      const { html, text } = await mailTo(to);
      expect(html).toContain("&lt;b&gt;hlavně&lt;/b&gt; rezervace");
      expect(html).not.toContain("<b>hlavně");
      expect(text).toContain("vasefirma.cz");
    }
  });

  it.each([["missing", {}], ["empty", { note: "" }], ["only spaces", { note: " \n " }]])("leaves no trace when %s", async (_name, part) => {
    expect(await submitCalculation(input(part))).toMatchObject({ status: "sent" });
    expect((await created(LEADS))[0].body).not.toHaveProperty("note");
    for (const to of [CUSTOMER, OWNER]) expect((await mailTo(to)).text).not.toMatch(/Poznámka/i);
  });

  it("has at most 1000 characters", async () => {
    expect(await submitCalculation(input({ note: "a".repeat(1001) }))).toMatchObject({ status: "failed", kind: "form", message: expect.stringContaining("1000") });
    await expectNothing();
    expect(await submitCalculation(input({ note: ` ${"a".repeat(1000)} ` }))).toMatchObject({ status: "sent" });
  });
});

describe("AC-001.9 choices the web does not offer", () => {
  const start: Selection = { base: "start", pages: 3, items: [], langs: 0, care: "none", payment: "once", rush: false };
  it.each<[string, Selection]>([
    ["START with 4 pages", { ...start, pages: 4 }],
    ["START in a hurry", { ...start, rush: true }],
    ["a subscription with a function of the system", { ...byznys, payment: "subscription" }],
    ["a subscription in a hurry", { ...byznys, items: [], payment: "subscription", rush: true }],
  ])("refuses %s", async (_name, selection) => {
    expect(await submitCalculation({ ...input(), selection })).toMatchObject({ status: "failed", kind: "form" });
    await expectNothing();
  });
});

describe("AC-002.1 a forged or outdated price", () => {
  it.each([
    ["one-time", { oneTime: 1 }], ["yearly", { yearly: 0 }], ["monthly", { monthly: 0 }], ["starting", { from: true }],
  ])("stores nothing and returns the price from the server when the %s price differs", async (_name, part) => {
    const state = await submitCalculation(input({ seen: { ...seen(byznys), ...part } }));
    expect(state).toEqual({ status: "price", price: calculate(byznys) });
    await expectNothing();
  });

  it("stores the new price once the visitor confirms it after a change of the price list", async () => {
    const old = input({ selection: { ...byznys, items: ["res-services"] } });
    BASES.byznys.price = original + 1000;
    const state = await submitCalculation(old);
    if (state.status !== "price") throw new Error(`unexpected ${state.status}`);
    expect(state.price.oneTime).toBe(59700);
    await expectNothing();
    const { oneTime, yearly, monthly, from } = state.price;
    expect(await submitCalculation({ ...old, seen: { oneTime, yearly, monthly, from } })).toMatchObject({ status: "sent" });
    expect((await created(LEADS))[0].body).toMatchObject({ one_time: 59700 });
    expect((await mailTo(CUSTOMER)).text).toContain("59 700 Kč");
  });
});

describe("AC-002.2 outages", () => {
  it("reports an error with another contact when both the database and the e-mail fail", async () => {
    await fake.setMode({ rejectDb: true, rejectEmail: true });
    expect(await submitCalculation(input())).toEqual({ ...failed, message: expect.stringContaining(CONTACT_EMAIL) });
    expect((await entries("/emails")).map(({ body }) => body.to)).toEqual([OWNER]);
  });

  it("succeeds and tells the owner when only the row is missing", async () => {
    await fake.setMode({ rejectDb: true });
    expect(await submitCalculation(input())).toEqual({ status: "sent", confirmationSent: true });
    expect((await entries("/emails")).map(({ body }) => body.to)).toEqual([OWNER, CUSTOMER]);
    expect((await mailTo(OWNER)).text).toContain("v databázi možná není");
    expect((await mailTo(CUSTOMER)).text).not.toContain("databázi");
  });

  it("succeeds without a confirmation when only the e-mails fail", async () => {
    await fake.setMode({ rejectEmail: true });
    expect(await submitCalculation(input())).toEqual({ status: "sent", confirmationSent: false });
    expect(await created(LEADS)).toHaveLength(1);
  });
});

describe("AC-002.5 one row and one e-mail each", () => {
  it("on a double click", async () => {
    await fake.setMode({ emailDelay: 300 });
    const states = await Promise.all([submitCalculation(input()), submitCalculation(input())]);
    expect(states.map(({ status }) => status)).toEqual(["sent", "sent"]);
    await expectOneOfEach();
  });

  it("does not promise a confirmation that is still being sent", async () => {
    await fake.setMode({ emailDelay: 500 });
    const states = await Promise.all([submitCalculation(input()), submitCalculation(input())]);
    expect(states.map((state) => state.status === "sent" && state.confirmationSent).sort()).toEqual([false, true]);
  });

  it("on a new attempt with the same id", async () => {
    await submitCalculation(input());
    expect(await submitCalculation(input({ id: ID.toUpperCase() }))).toEqual({ status: "sent", confirmationSent: true });
    await expectOneOfEach();
  });

  it("on a new attempt after the answers got lost", async () => {
    await fake.setMode({ loseReplies: true });
    expect(await submitCalculation(input())).toMatchObject(failed);
    await fake.setMode({ keepData: true });
    expect(await submitCalculation(input())).toEqual({ status: "sent", confirmationSent: true });
    await expectOneOfEach();
  }, 20_000);

  it("on a new attempt when only the e-mail got through before", async () => {
    await fake.setMode({ rejectDb: true });
    await submitCalculation(input());
    await fake.setMode({ keepData: true });
    expect(await submitCalculation(input())).toEqual({ status: "sent", confirmationSent: true });
    await expectOneOfEach();
  });
});

describe("AC-002.6 services that never answer", () => {
  it.each([
    ["both", { hangDb: true, hangEmail: true }, failed],
    ["the database", { hangDb: true }, { status: "sent", confirmationSent: true }],
    ["the e-mail service", { hangEmail: true }, { status: "sent", confirmationSent: false }],
    ["the database with slow e-mails", { hangDb: true, emailDelay: 3500 }, { status: "sent", confirmationSent: true }],
  ])("ends within 15 s without %s", async (_name, mode, expected) => {
    await fake.setMode(mode);
    const { result, took } = await timed(() => submitCalculation(input()));
    expect(result).toMatchObject(expected);
    expect(took).toBeLessThan(15_000);
  }, 20_000);
});

describe("AC-002.8 robots", () => {
  it.each([["a filled hidden field", { company: "Firma" }], ["a form filled too fast", { elapsedMs: 100 }], ["no filling time", { elapsedMs: undefined }]])(
    "shows an error with a phone and an e-mail for %s",
    async (_name, part) => {
      const state = await submitCalculation(input(part as Partial<CalculationInput>));
      expect(state).toEqual(failed);
      expect(state).toEqual({ ...failed, message: expect.stringContaining(CONTACT_EMAIL) });
      await expectNothing();
    }
  );

  it("stops an address over the limit", async () => {
    await fake.setMode({ flooding: true });
    expect(await submitCalculation(input())).toMatchObject({ status: "failed", kind: "send" });
    await expectNothing();
  });
});

describe("invalid input", () => {
  it.each([
    ["e-mail", { email: "neplatny" }], ["short e-mail", { email: `${"a".repeat(200)}@b.cz` }], ["consent", { consent: false }],
    ["combination", { selection: { ...byznys, payment: "subscription" } }], ["item", { selection: { ...byznys, items: ["x"] } }],
    ["shape of the choice", { selection: { ...byznys, base: ["byznys"] } }], ["choice", { selection: null }],
  ])("stores and sends nothing without a valid %s", async (_name, part) => {
    expect(await submitCalculation({ ...input(), ...(part as Partial<CalculationInput>) })).toMatchObject({ status: "failed", kind: "form" });
    await expectNothing();
  });

  it("refuses a huge e-mail without checking its shape", async () => {
    const { result, took } = await timed(() => submitCalculation(input({ email: `a@${".".repeat(60_000)}@` })));
    expect(result).toMatchObject({ status: "failed", kind: "form" });
    expect(took).toBeLessThan(500);
  });

  it.each([["id", { id: "1" }], ["seen price", { seen: undefined }]])("stores and sends nothing without a valid %s", async (_name, part) => {
    expect(await submitCalculation({ ...input(), ...(part as Partial<CalculationInput>) })).not.toMatchObject({ status: "sent" });
    await expectNothing();
  });
});

describe("AC-003.1 e-mails", () => {
  const cases: [string, Selection, string[]][] = [
    ["a system with care", byznys, ["58 900 Kč", "12 000 Kč", "2 490 Kč", "100 780 Kč", "-4 700 Kč"]],
    ["a subscription", { ...byznys, pages: 4, items: ["ai"], care: "none", payment: "subscription" }, ["12 900 Kč", "1 990 Kč", "36 780 Kč"]],
    ["an app", { ...byznys, base: "app", items: [], care: "none" }, ["od 89 000 Kč", "podle rozsahu"]],
    ["12 pages in a hurry with languages", { ...byznys, pages: 12, items: ["lang"], langs: 2, care: "none", rush: true }, ["od 64 400 Kč", "od 70 400 Kč", "10 700 Kč"]],
    ["design only", { ...byznys, base: "none", items: ["logo"], care: "none" }, ["6 900 Kč"]],
  ];
  it.each(cases)("give the customer and the owner the prices of the calculator for %s", async (_name, selection, prices) => {
    await submitCalculation(input({ selection }));
    for (const to of [CUSTOMER, OWNER]) {
      const { text } = await mailTo(to);
      for (const price of prices) expect(text).toContain(price);
      expect(text).toContain("Nejsem plátce DPH");
      expect(text).not.toMatch(/[·–—]|undefined|NaN/);
    }
  });

  it("name the monthly price next to the one-time price in the subject and the price box", async () => {
    await submitCalculation(input({ selection: { ...byznys, pages: 4, items: ["ai"], care: "none", payment: "subscription" } }));
    expect((await mailTo(OWNER)).subject).toContain("12 900 Kč a 1 990 Kč měsíčně");
    const { text } = await mailTo(CUSTOMER);
    expect(text).toContain("12 900 Kč");
    expect(text).toContain("a 1 990 Kč měsíčně");
  });

  it("answer to the other side and carry their own idempotency key", async () => {
    await submitCalculation(input());
    expect((await mailTo(CUSTOMER)).reply_to).toBe(OWNER);
    expect((await mailTo(OWNER)).reply_to).toBe(CUSTOMER);
    const keys = (await entries("/emails")).map(({ headers }) => headers["idempotency-key"]);
    expect(keys.sort()).toEqual([`lead-${ID}-customer`, `lead-${ID}-owner`]);
  });
});