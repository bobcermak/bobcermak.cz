import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { assertLocal, testEnv } from "../support/env.mjs";
import { startFakeServer } from "../support/fakeServer.mjs";

vi.mock("next/headers", () => ({ headers: async () => new Headers({ "x-forwarded-for": "203.0.113.7" }) }));

let fake: Awaited<ReturnType<typeof startFakeServer>>;
let submitContact: typeof import("@/lib/actions/contact").submitContact;

const question = () => ({ id: crypto.randomUUID(), name: "Test", email: "zakaznik@example.com", message: "Potřebuju web.", elapsedMs: 5000, company: "", promo: true });
const sent = async (path: string) => (await fake.requests()).filter((item: { path: string }) => item.path === path);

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

describe("promo claim", () => {
  const owner = async () => String((await sent("/emails"))[0].body.subject);

  it("is accepted while the offer is on", async () => {
    await submitContact(question());
    expect(await owner()).toContain("sleva 10 %");
  });

  it("is ignored when the offer is off, whatever the address says", async () => {
    await fake.setMode({ promoOff: true });
    await submitContact(question());
    const subjects = (await sent("/emails")).map((item: { body: { subject: string } }) => item.body.subject);
    expect(subjects.join(" ")).not.toContain("sleva");
  });

  it("stays off in the fallback texts used when the database is down", async () => {
    const { DEFAULT_SITE_SETTINGS } = await import("@/types/siteSettings");
    expect(DEFAULT_SITE_SETTINGS.promoEnabled).toBe(false);
  });
});