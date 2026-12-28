import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import type { Context } from "@netlify/functions";
import { assertLocal, testEnv } from "../support/env.mjs";
import { startFakeServer } from "../support/fakeServer.mjs";
import { calculate, type Selection } from "@/lib/pricing";
import type { CalculationInput } from "@/types/calculation";

vi.mock("next/headers", () => ({ headers: async () => new Headers({ "x-forwarded-for": "203.0.113.7" }) }));

type Entry = { path: string; headers: Record<string, string>; body: Record<string, unknown>; created?: boolean };
const LEADS = "/rest/v1/leads";
const CLAIM = "/rest/v1/rpc/lead_retry_claim";
const MARK = "/rest/v1/rpc/lead_retry_mark";
const OVERDUE = "/rest/v1/rpc/lead_retry_overdue";
const ID = "6f1c2f6e-0f0e-4d8e-9a53-0d6b0c7e4a11";
const OWNER = "majitel@example.com";
const CUSTOMER = "zakaznik@example.com";
const selection: Selection = { base: "byznys", pages: 8, items: ["res-services", "reviews"], langs: 0, care: "pece", payment: "once", rush: false };
const { oneTime, yearly, monthly, from } = calculate(selection);
const input: CalculationInput = { id: ID, email: CUSTOMER, consent: true, selection, seen: { oneTime, yearly, monthly, from }, company: "", elapsedMs: 5000 };

let fake: Awaited<ReturnType<typeof startFakeServer>>;
let submitCalculation: typeof import("@/lib/actions/calculation").submitCalculation;
let handler: typeof import("@/netlify/functions/lead-retry.mjs").default;

const entries = async (path: string) => (await fake.requests()).filter((entry: Entry) => entry.path === path) as Entry[];
const ownerMails = async () => (await entries("/emails")).filter(({ created, body }) => created && body.to === OWNER);
const run = (context = "production") => handler(new Request("http://127.0.0.1/"), { deploy: { context } } as Context);
const askHealth = async () => {
  vi.resetModules();
  const { GET } = await import("@/app/api/health/leads/route");
  return GET();
};
const setEnv = (part: Record<string, string> = {}) =>
  Object.entries({ ...testEnv(fake.url), APP_ENV: "production", ...part }).forEach(([name, value]) => vi.stubEnv(name, value));
const storeWaiting = (count: number, part: Record<string, unknown> = {}) =>
  Promise.all(
    Array.from({ length: count }, (_, index) =>
      fetch(`${fake.url}${LEADS}`, {
        method: "POST",
        body: JSON.stringify({ id: ID.replace(/..$/, String(index + 10)), email: CUSTOMER, project_type: "start", pages: 1, extras: [], one_time: 9900, pricing_version: "x", ...part }),
      })
    )
  );

beforeAll(async () => {
  fake = await startFakeServer();
  assertLocal(testEnv(fake.url));
  setEnv();
  ({ submitCalculation } = await import("@/lib/actions/calculation"));
  handler = (await import("@/netlify/functions/lead-retry.mjs")).default;
});

beforeEach(async () => {
  setEnv();
  await fake.setMode();
});

afterAll(async () => {
  vi.unstubAllEnvs();
  await fake.close();
});

describe("time of the owner's e-mail", () => {
  it("is stored with the key once the e-mail is out", async () => {
    await submitCalculation(input);
    expect((await entries(MARK)).map(({ body }) => body)).toEqual([{ p_key: "test-retry-key", p_id: ID }]);
  });

  it("is not stored when the owner's e-mail fails", async () => {
    await fake.setMode({ rejectEmail: true });
    await submitCalculation(input);
    expect(await entries(MARK)).toEqual([]);
  });

  it.each([["the key is missing", { LEAD_RETRY_KEY: "" }, {}], ["the write fails", {}, { rejectMark: true }]])(
    "does not affect the answer when %s",
    async (_name, env, mode) => {
      setEnv(env);
      await fake.setMode(mode);
      expect(await submitCalculation(input)).toEqual({ status: "sent", confirmationSent: true });
    }
  );
});

describe("an address Resend refuses to answer to", () => {
  it("still brings the calculation to the owner, exactly once", async () => {
    const email = "jan..novak@example.com";
    await submitCalculation({ ...input, email });
    await fake.setMode({ keepData: true, leadAge: 10 });
    await run();
    const mails = await ownerMails();
    expect(mails).toHaveLength(1);
    expect(mails[0].body.reply_to).toBeUndefined();
    expect(mails[0].body.text).toContain(email);
    expect(await entries(MARK)).toHaveLength(1);
  });
});

describe("AC-002.4 the scheduled function", () => {
  it("mails a calculation the owner did not get, exactly once", async () => {
    await fake.setMode({ rejectEmail: true });
    await submitCalculation(input);
    await fake.setMode({ keepData: true, leadAge: 10 });
    expect((await run()).status).toBe(200);
    expect((await run()).status).toBe(200);
    const mails = await ownerMails();
    expect(mails).toHaveLength(1);
    expect(mails[0].headers["idempotency-key"]).toBe(`lead-${ID}-owner`);
    expect(mails[0].body).toMatchObject({ reply_to: CUSTOMER, subject: expect.stringContaining("58 900 Kč a 2 490 Kč měsíčně") });
    expect(mails[0].body.subject).not.toContain("možná už dorazilo");
    for (const text of [CUSTOMER, "BYZNYS", "Online rezervace termínů", "Balíček Služby", "-4 700 Kč", "58 900 Kč", "12 000 Kč", "PÉČE", "8"]) {
      expect(mails[0].body.text).toContain(text);
    }
    expect(`${mails[0].body.subject} ${mails[0].body.text}`).not.toMatch(/[·–—]|undefined|null|NaN/);
    expect((await entries("/emails")).filter(({ created, body }) => created && body.to === CUSTOMER)).toEqual([]);
  });

  it("does not repeat an e-mail that went out without being marked", async () => {
    await fake.setMode({ rejectMark: true });
    await submitCalculation(input);
    await fake.setMode({ keepData: true, leadAge: 10 });
    await run();
    expect(await ownerMails()).toHaveLength(1);
    expect(await entries(MARK)).toHaveLength(2);
    await run();
    expect(await entries("/emails")).toHaveLength(3);
  });

  it("tries again after a failed attempt", async () => {
    await fake.setMode({ rejectEmail: true, leadAge: 10 });
    await storeWaiting(1);
    expect((await run()).status).toBe(500);
    expect(await entries(MARK)).toEqual([]);
    await fake.setMode({ keepData: true, leadAge: 10 });
    await run();
    expect(await ownerMails()).toHaveLength(1);
  });

  it.each<[string, Record<string, unknown>]>([
    ["broken savings", { savings: [null, 5, { id: "x" }, { amount: 1 }] }],
    ["an address that cannot be answered", { email: "jan..novak@example.com" }],
  ])("mails a row with %s too", async (_name, part) => {
    await fake.setMode({ leadAge: 10 });
    await storeWaiting(1, part);
    expect((await run()).status).toBe(200);
    const [{ body }] = await ownerMails();
    expect(body.reply_to).toBe(part.email ? undefined : CUSTOMER);
    expect(body.text).not.toMatch(/undefined|NaN/);
  });

  it("sends the rest when one row cannot be turned into an e-mail", async () => {
    await fake.setMode({ leadAge: 10 });
    await storeWaiting(1, { id: "broken", extras: null });
    await storeWaiting(1);
    expect((await run()).status).toBe(500);
    expect(await ownerMails()).toHaveLength(1);
    expect((await entries(MARK)).map(({ body }) => body.p_id)).toEqual([ID.replace(/..$/, "10")]);
  });

  it("warns in the subject when the first e-mail is out of the reach of Resend", async () => {
    await fake.setMode({ leadAge: 25 * 60 });
    await storeWaiting(1);
    await run();
    expect((await ownerMails())[0].body.subject).toContain("možná už dorazilo");
  });

  it("ends within 20 s without starting what it cannot finish", async () => {
    await fake.setMode({ hangEmail: true, leadAge: 10 });
    await storeWaiting(10);
    const start = Date.now();
    await run();
    expect(Date.now() - start).toBeLessThan(20_000);
    expect((await entries("/emails")).length).toBeLessThan(10);
  }, 25_000);

  it.each(["LEAD_RETRY_KEY", "RESEND_API_KEY", "LEAD_TO_EMAIL"])("claims and sends nothing and logs an error without %s", async (name) => {
    const log = vi.spyOn(console, "error");
    await fake.setMode({ leadAge: 10 });
    await storeWaiting(1);
    setEnv({ [name]: "" });
    expect((await run()).status).toBe(500);
    expect(log).toHaveBeenCalled();
    expect([...(await entries(CLAIM)), ...(await entries("/emails"))]).toEqual([]);
    log.mockRestore();
  });

  it.each([["the key is wrong", { LEAD_RETRY_KEY: "wrong" }, {}], ["the database never answers", {}, { hangDb: true }]])(
    "sends nothing when %s",
    async (_name, env, mode) => {
      setEnv(env);
      await storeWaiting(1);
      await fake.setMode({ keepData: true, leadAge: 10, ...mode });
      expect((await run()).status).toBe(500);
      expect(await entries("/emails")).toEqual([]);
    },
    10_000
  );

  it("works only on the live web and with its tables", async () => {
    await fake.setMode({ leadAge: 10 });
    await storeWaiting(1);
    for (const context of ["branch-deploy", "deploy-preview", "dev"]) await run(context);
    expect(await entries(CLAIM)).toEqual([]);
    setEnv({ APP_ENV: "" });
    await run();
    expect((await entries(CLAIM))[0].headers["content-profile"]).toBe("public");
    expect((await ownerMails())[0].body.subject).not.toContain("[ZKOUŠKA]");
  });

  it("is planned every 15 minutes", async () => {
    expect((await import("@/netlify/functions/lead-retry.mjs")).config).toEqual({ schedule: "*/15 * * * *" });
  });
});

describe("AC-002.10 the health address", () => {
  it("fails while a calculation waits over an hour and recovers once it is sent", async () => {
    await fake.setMode({ leadAge: 61 });
    expect((await askHealth()).status).toBe(200);
    await storeWaiting(1);
    const late = await askHealth();
    expect([late.status, await late.text()]).toEqual([503, ""]);
    await run();
    const fine = await askHealth();
    expect([fine.status, await fine.text()]).toEqual([200, ""]);
  });

  it.each([["the key is missing", { LEAD_RETRY_KEY: "" }, {}], ["the key is wrong", { LEAD_RETRY_KEY: "wrong" }, {}], ["the database never answers", {}, { hangDb: true }]])(
    "fails when %s",
    async (_name, env, mode) => {
      setEnv(env);
      await fake.setMode(mode);
      expect((await askHealth()).status).toBe(503);
    },
    10_000
  );

  it("keeps the result for a minute", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    try {
      vi.resetModules();
      const { GET } = await import("@/app/api/health/leads/route");
      await Promise.all([GET(), GET()]);
      vi.setSystemTime(Date.now() + 59_000);
      await GET();
      expect(await entries(OVERDUE)).toHaveLength(1);
      vi.setSystemTime(Date.now() + 2_000);
      await GET();
      expect(await entries(OVERDUE)).toHaveLength(2);
    } finally {
      vi.useRealTimers();
    }
  });
});