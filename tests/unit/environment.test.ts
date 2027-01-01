import { createElement } from "react";
import type { Resend } from "resend";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { testEnv } from "../support/env.mjs";
import { startFakeServer } from "../support/fakeServer.mjs";

const load = async (vars: Record<string, string>) => {
  vi.resetModules();
  Object.entries(vars).forEach(([name, value]) => vi.stubEnv(name, value));
};
const send = async (appEnv: string, owner = "majitel@example.com") => {
  await load({ APP_ENV: appEnv, LEAD_TO_EMAIL: owner });
  const { sendEmail } = await import("@/lib/services/resend/send");
  const calls: Record<string, unknown>[] = [];
  const resend = { emails: { send: async (payload: Record<string, unknown>) => (calls.push(payload), { data: { id: "1" }, error: null }) } };
  const ok = await sendEmail(
    resend as unknown as Resend,
    "test",
    { from: "kalkulacka@example.com", to: "zakaznik@example.com", subject: "Kalkulace", replyTo: "odpoved@example.com", bcc: "skryta@example.com" },
    createElement("p", null, "Text")
  );
  return { ok, calls };
};

afterEach(() => vi.unstubAllEnvs());

describe("build environment", () => {
  const build = async (context: string, netlify = "true") => {
    await load({ CONTEXT: context, NETLIFY: netlify });
    return (await import("@/next.config")).default.env?.APP_ENV;
  };

  it.each([["production", "production"], ["branch-deploy", "test"], ["deploy-preview", "test"]])(
    "on Netlify, context %s builds %s",
    async (context, expected) => expect(await build(context)).toBe(expected)
  );

  it.each(["", "something-new"])("stops a Netlify build with context \"%s\"", async (context) => {
    await expect(build(context)).rejects.toThrow("CONTEXT");
  });

  it.each(["", "something-new", "dev"])("builds test outside Netlify with context \"%s\"", async (context) => {
    expect(await build(context, "")).toBe("test");
  });
});

describe("database schema", () => {
  let fake: Awaited<ReturnType<typeof startFakeServer>>;

  beforeEach(async () => {
    fake = await startFakeServer();
  });

  afterEach(() => fake.close());

  it.each([["production", "public"], ["test", "test"], ["", "test"]])("APP_ENV \"%s\" uses schema %s", async (appEnv, schema) => {
    await load({ ...testEnv(fake.url), APP_ENV: appEnv });
    const { insertMessage } = await import("@/lib/services/supabase/queries/messages");
    const { isFlooding } = await import("@/lib/services/supabase/queries/rateLimit");
    const { getSiteSettings } = await import("@/lib/services/supabase/queries/siteSettings");
    await insertMessage({ id: "2f1c9d3e-8a4b-4c5d-9e6f-1a2b3c4d5e6f", name: "Test", email: "zakaznik@example.com", message: "Text" }, AbortSignal.timeout(4000));
    await isFlooding("203.0.113.7");
    await getSiteSettings();
    const [insert, rpc, settings] = await fake.requests();
    expect(insert.headers["content-profile"]).toBe(schema);
    expect(rpc.headers["content-profile"]).toBe(schema);
    expect(settings.headers["accept-profile"]).toBe(schema);
  });
});

describe("e-mail recipient", () => {
  it("keeps the recipient and subject in production", async () => {
    const { calls } = await send("production");
    expect(calls[0]).toMatchObject({ to: "zakaznik@example.com", subject: "Kalkulace", replyTo: "odpoved@example.com", bcc: "skryta@example.com" });
  });

  it("sends only to the owner in test, with the original address in the subject", async () => {
    const { calls } = await send("test");
    expect(calls[0]).toMatchObject({ to: "majitel@example.com", subject: "[ZKOUŠKA] Kalkulace (pro zakaznik@example.com)" });
    expect(calls[0]).not.toHaveProperty("replyTo");
    expect(calls[0]).not.toHaveProperty("bcc");
  });

  it("sends nothing in test without the owner address", async () => {
    expect(await send("test", "")).toEqual({ ok: false, calls: [] });
  });
});