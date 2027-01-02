import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { assertLocal, testEnv } from "../support/env.mjs";
import { startFakeServer } from "../support/fakeServer.mjs";
import { callPhrase, CALL_TIMES, checkSlot, offeredDays, shortCall } from "@/lib/callSlots";
import type { CallInput } from "@/types/inquiry";

vi.mock("next/headers", () => ({ headers: async () => new Headers({ "x-forwarded-for": "203.0.113.7" }) }));

const NOW = new Date("2027-01-04T10:00:00Z");
const nextSaturday = () => {
  const day = new Date();
  day.setUTCDate(day.getUTCDate() + (6 - day.getUTCDay() || 7));
  return day.toISOString().slice(0, 10);
};

describe("call slots", () => {
  it("offers half hours from 15:00 to 20:00", () => {
    expect(CALL_TIMES).toHaveLength(11);
    expect([CALL_TIMES[0], CALL_TIMES[1], CALL_TIMES[10]]).toEqual(["15:00", "15:30", "20:00"]);
  });

  it.each([
    ["2027-01-04T10:00:00Z", ["2027-01-05", "2027-01-06", "2027-01-07", "2027-01-08", "2027-01-11"]],
    ["2027-03-24T10:00:00Z", ["2027-03-25", "2027-03-30", "2027-03-31", "2027-04-01", "2027-04-02"]],
    ["2026-12-23T23:30:00Z", ["2026-12-28", "2026-12-29", "2026-12-30", "2026-12-31", "2027-01-04"]],
  ])("AC-016.2 at %s offers the next five workdays without holidays", (now, days) => {
    expect(offeredDays(new Date(now))).toEqual(days);
  });

  it.each([
    ["2027-01-05", "15:00", "2027-01-05T14:00:00.000Z"],
    ["2027-01-18", "20:00", "2027-01-18T19:00:00.000Z"],
  ])("keeps the Prague time of %s %s", (date, time, callAt) => {
    expect(checkSlot(date, time, NOW)).toEqual({ callAt });
  });

  it("follows the summer time", () => {
    expect(checkSlot("2027-03-31", "17:30", new Date("2027-03-24T10:00:00Z"))).toEqual({ callAt: "2027-03-31T15:30:00.000Z" });
  });

  it.each([
    ["2027-01-09", "16:00", "day"],
    ["2027-01-10", "16:00", "day"],
    ["2027-01-19", "16:00", "day"],
    ["2027-01-04", "16:00", "past"],
    ["2026-12-30", "16:00", "past"],
    ["2027-02-30", "16:00", "day"],
    ["zítra", "16:00", "day"],
    ["2027-01-05", "14:30", "time"],
    ["2027-01-05", "20:30", "time"],
    ["2027-01-05", "16:15", "time"],
  ])("AC-016.2 refuses %s %s", (date, time, error) => {
    expect(checkSlot(date, time, NOW)).toEqual({ error });
  });

  it("refuses a holiday inside the fortnight", () => {
    expect(checkSlot("2027-03-26", "16:00", new Date("2027-03-24T10:00:00Z"))).toEqual({ error: "day" });
  });

  it("says the day and time in words", () => {
    expect(callPhrase("2027-01-14", "17:00")).toBe("ve čtvrtek 14. 1. v 17:00");
    expect(shortCall("2027-01-14", "17:00")).toBe("čt 14. 1. v 17:00");
  });
});

describe("submitCall", () => {
  let fake: Awaited<ReturnType<typeof startFakeServer>>;
  let submitCall: typeof import("@/lib/actions/call").submitCall;
  const call = (fields: Partial<CallInput> = {}): CallInput => ({
    id: crypto.randomUUID(), phone: "+420 777 123 456", date: offeredDays()[0], time: "17:00", about: "", elapsedMs: 5000, company: "", ...fields,
  });
  const sent = async (path: string) => (await fake.requests()).filter((item: { path: string }) => item.path === path);

  beforeAll(async () => {
    fake = await startFakeServer();
    Object.assign(process.env, testEnv(fake.url));
    assertLocal(process.env);
    ({ submitCall } = await import("@/lib/actions/call"));
  });
  afterAll(() => fake.close());
  beforeEach(async () => {
    await fake.setMode();
  });
  afterEach(() => vi.restoreAllMocks());

  it("AC-016.2 stores the call and mails only the owner", async () => {
    const input = call({ about: "Web pro kavárnu" });
    expect(await submitCall(input)).toMatchObject({ status: "sent" });
    const [row] = await sent("/rest/v1/messages");
    expect(row.body).toMatchObject({ id: input.id, source: "hovor", phone: "+420777123456", email: null, topic: "Dotaz", status: "new" });
    expect(row.body.call_at).toBe((checkSlot(input.date, input.time) as { callAt: string }).callAt);
    expect(row.body.message).toBe(`Chce hovor ${callPhrase(input.date, input.time)}.\nTéma: Web pro kavárnu`);
    const [mail, ...rest] = await sent("/emails");
    expect(rest).toHaveLength(0);
    expect(mail.body.subject).toContain(`Hovor ${shortCall(input.date, input.time)}, +420 777 123 456`);
    expect(mail.body.html).toContain("tel:+420777123456");
    expect(mail.body.html).toContain(callPhrase(input.date, input.time));
    expect(mail.headers["idempotency-key"]).toBe(`message-${input.id}-owner`);
  });

  it.each<[string, Partial<CallInput>]>([
    ["a weekend", { date: nextSaturday() }],
    ["an hour before 15:00", { time: "14:00" }],
    ["an hour after 20:00", { time: "21:00" }],
    ["a wrong number", { phone: "+420 123" }],
  ])("AC-016.2 refuses %s and sends nothing", async (_, fields) => {
    expect(await submitCall(call(fields))).toMatchObject({ status: "failed", kind: "form" });
    expect(await sent("/rest/v1/messages")).toHaveLength(0);
    expect(await sent("/emails")).toHaveLength(0);
  });

  it("AC-016.3 says what happened when the e-mail does not leave", async () => {
    await fake.setMode({ rejectEmail: true });
    const state = await submitCall(call());
    expect(state).toMatchObject({ status: "failed", kind: "send" });
    expect((state as { message: string }).message).toContain("+420 774 377 630");
  });
});