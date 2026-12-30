import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { assertLocal, testEnv } from "../support/env.mjs";
import { startFakeServer } from "../support/fakeServer.mjs";
import type { LeadSelection } from "@/types/lead";
import { FORM_IDLE } from "@/types/formState";

vi.mock("next/headers", () => ({ headers: async () => new Headers({ "x-forwarded-for": "203.0.113.7" }) }));

const selection: LeadSelection = { type: "admin", pages: 4, extras: ["blog"], rush: false };
const form = (fields: Record<string, string>) => {
  const data = new FormData();
  Object.entries({ elapsedMs: "5000", gdpr: "on", name: "Test", email: "zakaznik@example.com", ...fields })
    .forEach(([key, value]) => data.set(key, value));
  return data;
};

let fake: Awaited<ReturnType<typeof startFakeServer>>;
let submitLead: typeof import("@/lib/actions/lead").submitLead;
let submitContact: typeof import("@/lib/actions/contact").submitContact;

const sent = async (path: string) => (await fake.requests()).filter((item: { path: string }) => item.path === path);
const recipients = async () => (await sent("/emails")).map((item: { body: { to: string } }) => item.body.to);

beforeAll(async () => {
  fake = await startFakeServer();
  const env = testEnv(fake.url);
  assertLocal(env);
  Object.entries({ ...env, APP_ENV: "production" }).forEach(([name, value]) => vi.stubEnv(name, value));
  ({ submitLead } = await import("@/lib/actions/lead"));
  ({ submitContact } = await import("@/lib/actions/contact"));
});

beforeEach(() => fake.setMode());

afterAll(async () => {
  vi.unstubAllEnvs();
  await fake.close();
});

describe("submitLead", () => {
  it("stores the price counted on the server and mails the customer and the owner", async () => {
    const state = await submitLead(selection, FORM_IDLE, form({}));
    expect(state).toEqual({ status: "sent", confirmationSent: true });
    const [row] = await sent("/rest/v1/leads");
    expect(row.body).toMatchObject({ source: "kalkulacka", email: "zakaznik@example.com", price_label: "29 000 až 34 000 Kč" });
    expect(await recipients()).toEqual(["zakaznik@example.com", "majitel@example.com"]);
  });

  it("still mails the owner when the database rejects the row", async () => {
    await fake.setMode({ rejectDb: true });
    expect(await submitLead(selection, FORM_IDLE, form({}))).toEqual({ status: "sent", confirmationSent: true });
    expect(await recipients()).toContain("majitel@example.com");
  });

  it("keeps the row when the e-mail is rejected", async () => {
    await fake.setMode({ rejectEmail: true });
    expect(await submitLead(selection, FORM_IDLE, form({}))).toEqual({ status: "sent", confirmationSent: false });
    expect(await sent("/rest/v1/leads")).toHaveLength(1);
  });

  it("reports an error when both the database and the e-mail fail", async () => {
    await fake.setMode({ rejectDb: true, rejectEmail: true });
    expect(await submitLead(selection, FORM_IDLE, form({}))).toMatchObject({ status: "failed", kind: "send" });
  });

  it.each([["e-mail", { email: "neplatny" }], ["consent", { gdpr: "" }], ["hidden field", { company: "bot" }]])(
    "stores and sends nothing without a valid %s",
    async (_name, fields) => {
      expect(await submitLead(selection, FORM_IDLE, form(fields))).toMatchObject({ status: "failed", kind: "form" });
      expect(await sent("/rest/v1/leads")).toHaveLength(0);
      expect(await recipients()).toEqual([]);
    }
  );

  it("stops an address over the limit", async () => {
    await fake.setMode({ flooding: true });
    expect(await submitLead(selection, FORM_IDLE, form({}))).toMatchObject({ status: "failed", kind: "send" });
    const [check] = await sent("/rest/v1/rpc/rate_limit_check");
    expect(check.body).toEqual({ p_ip: "203.0.113.7", p_window_ms: 600000, p_max: 10 });
    expect(await sent("/rest/v1/leads")).toHaveLength(0);
  });
});

describe("submitContact", () => {
  it("stores the message and mails the customer and the owner", async () => {
    const state = await submitContact(FORM_IDLE, form({ message: "Potřebuju web." }));
    expect(state).toEqual({ status: "sent", confirmationSent: true });
    const [row] = await sent("/rest/v1/messages");
    expect(row.body).toMatchObject({ source: "dotazy", message: "Potřebuju web." });
    expect(await recipients()).toEqual(["majitel@example.com", "zakaznik@example.com"]);
  });

  it("asks for a message", async () => {
    expect(await submitContact(FORM_IDLE, form({ message: "" }))).toMatchObject({ status: "failed", kind: "form" });
    expect(await sent("/rest/v1/messages")).toHaveLength(0);
  });
});

describe("promo claim", () => {
  const owner = async () => String((await sent("/emails"))[0].body.subject);

  it("is accepted while the offer is on", async () => {
    await submitContact(FORM_IDLE, form({ message: "Potřebuju web.", sleva: "5" }));
    expect(await owner()).toContain("sleva 10 %");
  });

  it("is ignored when the offer is off, whatever the address says", async () => {
    await fake.setMode({ promoOff: true });
    await submitContact(FORM_IDLE, form({ message: "Potřebuju web.", sleva: "5" }));
    await submitLead(selection, FORM_IDLE, form({ sleva: "5" }));
    const subjects = (await sent("/emails")).map((item: { body: { subject: string } }) => item.body.subject);
    expect(subjects.join(" ")).not.toContain("sleva");
  });

  it("stays off in the fallback texts used when the database is down", async () => {
    const { DEFAULT_SITE_SETTINGS } = await import("@/types/siteSettings");
    expect(DEFAULT_SITE_SETTINGS.promoEnabled).toBe(false);
  });
});