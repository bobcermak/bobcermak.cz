import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { assertLocal, testEnv } from "../support/env.mjs";
import { startFakeServer } from "../support/fakeServer.mjs";
import { readDraft, saveDraft } from "@/lib/draft";
import { proposalText, proposeCall } from "@/lib/callProposal";
import { fixMail } from "@/lib/mailTypo";
import { normalizePhone, phoneError, showPhone } from "@/lib/phone";
import { EMPTY, readTyped } from "@/components/layout/home/question/useContactField";
import type { InquiryInput } from "@/types/inquiry";

vi.mock("next/headers", () => ({ headers: async () => new Headers({ "x-forwarded-for": "203.0.113.7" }) }));

const ID = "2f1c9d3e-8a4b-4c5d-9e6f-1a2b3c4d5e6f";
const inquiry = (fields: Partial<InquiryInput> = {}): InquiryInput =>
  ({ id: ID, name: "Jan", email: "jan@example.com", message: "Potřebuju web.", elapsedMs: 5000, company: "", ...fields });
const byPhone = (phone: string, callWindow: InquiryInput["callWindow"] = "vecer") => inquiry({ email: "", phone, callWindow });

describe("phone", () => {
  it.each([["+420 777 123 456", "+420777123456"], ["+421901123456", "+421901123456"], ["+49 151 23456789", "+4915123456789"], ["+33 6 12 34 56 78", "+33612345678"]])(
    "AC-016.6 keeps %s in the international form",
    (typed, stored) => expect(normalizePhone(typed)).toBe(stored)
  );

  it("AC-016.6 refuses in the form what the server would refuse", () => {
    expect(phoneError("xx", "1", "23456")).not.toBe("");
  });

  it.each(["", "777123456", "+420 777 123 45", "+420 7771234567", "+420 abc", "+1 234", "+3312345678901234"])("AC-016.6 refuses %s", (typed) => {
    expect(normalizePhone(typed)).toBeNull();
  });

  it("says how many digits are missing", () => {
    expect(phoneError("cz", "", "77712345")).toBe("Za předvolbou +420 má být 9 číslic, teď jich je 8.");
    expect(phoneError("cz", "", "777123456")).toBe("");
    expect(phoneError("xx", "", "612345678")).toBe("Doplňte předvolbu země, třeba 33 pro Francii.");
    expect(showPhone("+420777123456")).toBe("+420 777 123 456");
  });
});

describe("one field for e-mail and phone", () => {
  const type = (text: string) => [...text].reduce((contact, key) => readTyped(contact, contact.value + key), EMPTY);

  it.each(["123.novak@firma.cz", "777-info@firma.cz", "12.jan@seznam.cz"])("keeps every character of %s", (address) => {
    expect(type(address)).toMatchObject({ value: address, isPhone: false });
  });

  it.each([["420777123456", "777 123 456"], ["7771234567", "777 123 456"], ["+420777123456", "777 123 456"]])("reads %s as %s", (typed, value) => {
    expect(type(typed)).toMatchObject({ value, country: "cz", isPhone: true });
  });

  it("groups the number again after a change in the middle", () => {
    expect(readTyped(type("777123456"), "777 1 456")).toMatchObject({ value: "777 145 6" });
  });

  it("groups a number while it is typed", () => {
    expect(type("777123456")).toMatchObject({ value: "777 123 456", isPhone: true });
  });
});

describe("message with a proposed call", () => {
  it.each([
    ["2027-01-01T22:30:00Z", "vecer", "v pondělí 4. 1. v 18:00"],
    ["2027-01-04T10:00:00Z", "odpoledne", "v úterý 5. 1. v 16:00"],
    ["2027-03-25T10:00:00Z", "kdykoliv", "v úterý 30. 3. v 17:00"],
    ["2026-12-23T10:00:00Z", "kdykoliv", "v pondělí 28. 12. v 17:00"],
    ["2027-07-01T22:30:00Z", "vecer", "ve středu 7. 7. v 18:00"],
  ] as const)("sent at %s offers the next workday", (now, callWindow, when) => {
    expect(proposeCall(callWindow, new Date(now))).toBe(when);
    expect(proposalText(callWindow, new Date(now))).toContain(`Můžu vám zavolat ${when}?`);
  });
});

describe("mistyped e-mail", () => {
  it.each([["jan@seznma.cz", "jan@seznam.cz"], ["jan@gmail.cz", "jan@gmail.com"], ["jan@gmial.com", "jan@gmail.com"], ["jan@seznam,cz", "jan@seznam.cz"]])(
    "offers a correction of %s",
    (typed, fixed) => expect(fixMail(typed)).toBe(fixed)
  );

  it.each(["jan@seznam.cz", "jan@email.com", "jan@mojefirma.cz", "jan", ""])("leaves %s alone", (typed) => expect(fixMail(typed)).toBe(""));
});

describe("AC-016.5 unfinished question", () => {
  const store = new Map<string, string>();
  beforeEach(() => {
    store.clear();
    vi.stubGlobal("localStorage", {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => store.set(key, value),
      removeItem: (key: string) => store.delete(key),
    });
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("stays for 7 days and then goes away", () => {
    expect(saveDraft("Rozepsaný text")).toBe(true);
    vi.advanceTimersByTime(7 * 86_400_000 - 1000);
    expect(readDraft()).toBe("Rozepsaný text");
    vi.advanceTimersByTime(2000);
    expect(readDraft()).toBe("");
    expect(store.size).toBe(0);
  });

  it("is removed when empty and survives a missing storage", () => {
    saveDraft("a");
    saveDraft("  ");
    expect(store.size).toBe(0);
    vi.stubGlobal("localStorage", undefined);
    expect(saveDraft("a")).toBe(false);
    expect(readDraft()).toBe("");
  });
});

describe("submitContact", () => {
  let fake: Awaited<ReturnType<typeof startFakeServer>>;
  let submitContact: typeof import("@/lib/actions/contact").submitContact;
  const sent = async (path: string) => (await fake.requests()).filter((item: { path: string }) => item.path === path);
  const rows = () => sent("/rest/v1/messages");
  const mails = async () => (await sent("/emails")).filter((item: { created?: boolean }) => item.created);

  beforeAll(async () => {
    fake = await startFakeServer();
    const env = testEnv(fake.url);
    assertLocal(env);
    Object.entries({ ...env, APP_ENV: "production" }).forEach(([name, value]) => vi.stubEnv(name, value));
    ({ submitContact } = await import("@/lib/actions/contact"));
  });
  beforeEach(() => fake.setMode());
  afterAll(async () => {
    vi.unstubAllEnvs();
    await fake.close();
  });

  it("AC-016.4 stores the question and mails the owner and the customer", async () => {
    expect(await submitContact(inquiry())).toEqual({ status: "sent", confirmationSent: true });
    const [row] = await rows();
    expect(row.body).toMatchObject({ id: ID, source: "dotazy", topic: "Dotaz", email: "jan@example.com", name: "Jan", status: "new" });
    expect(row.body).not.toHaveProperty("phone");
    expect((await mails()).map((mail: { body: { to: string } }) => mail.body.to)).toEqual(["majitel@example.com", "jan@example.com"]);
  });

  it("AC-016.6 mails a question with a phone only to the owner, with the time to call", async () => {
    expect(await submitContact(byPhone("+421 901 123 456"))).toEqual({ status: "sent", confirmationSent: false });
    const [row] = await rows();
    expect(row.body).toMatchObject({ phone: "+421901123456", call_window: "vecer" });
    expect(row.body.email).toBeNull();
    const [owner, ...others] = await mails();
    expect(others).toHaveLength(0);
    expect(owner.body.subject).toBe("Nový dotaz od +421 901 123 456");
    expect(owner.body.reply_to).toBeUndefined();
    expect(owner.body.html).toContain(`href="tel:+421901123456"`);
    expect(owner.body.text).toContain("večer");
    expect(owner.body.text).toContain("Můžu vám zavolat v");
    expect(owner.body.html).toContain(`href="sms:+421901123456?&amp;body=`);
  });

  it("AC-016.6 refuses a wrong number and stores nothing", async () => {
    expect(await submitContact(byPhone("+420 123"))).toMatchObject({ status: "failed", kind: "form" });
    expect(await rows()).toHaveLength(0);
  });

  it.each([["message", { message: "  " }], ["e-mail", { email: "neplatny" }], ["contact", { email: "" }], ["id", { id: "x" }], ["long message", { message: "a".repeat(2001) }]])(
    "refuses a missing or wrong %s",
    async (_name, fields) => {
      expect(await submitContact(inquiry(fields))).toMatchObject({ status: "failed", kind: "form" });
      expect(await rows()).toHaveLength(0);
      expect(await mails()).toHaveLength(0);
    }
  );

  it.each([["hidden field", { company: "bot" }], ["too fast", { elapsedMs: 100 }]])("tells a robot it failed (%s)", async (_name, fields) => {
    expect(await submitContact(inquiry(fields))).toMatchObject({ status: "failed", kind: "send" });
    expect(await rows()).toHaveLength(0);
  });

  it("AC-016.7 does not add a second row or e-mail when sent again", async () => {
    await submitContact(inquiry());
    expect(await submitContact(inquiry())).toEqual({ status: "sent", confirmationSent: true });
    const attempts = await rows();
    expect(attempts.filter((item: { created?: boolean }) => item.created)).toHaveLength(1);
    expect(await mails()).toHaveLength(2);
  });

  it("AC-016.7 reaches the owner when the database is silent", async () => {
    await fake.setMode({ hangDb: true });
    expect(await submitContact(inquiry())).toMatchObject({ status: "sent" });
  }, 20_000);

  it("AC-016.7 ends with an error and the phone number when the e-mail service is silent", async () => {
    await fake.setMode({ hangEmail: true });
    const started = Date.now();
    const state = await submitContact(inquiry());
    expect(Date.now() - started).toBeLessThan(15_000);
    expect(state).toMatchObject({ status: "failed", kind: "send", message: expect.stringContaining("+420 774 377 630") });
  }, 20_000);
});