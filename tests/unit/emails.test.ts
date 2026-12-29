import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { assertLocal, testEnv } from "../support/env.mjs";
import { startFakeServer } from "../support/fakeServer.mjs";
import { startDeadline } from "@/lib/deadline";
import { calculate, type Selection } from "@/lib/pricing";
import { CONTACT_PHONE, MESSAGE_MAX } from "@/types/contact";
import { FORM_IDLE } from "@/types/formState";
import { DEFAULT_SITE_SETTINGS } from "@/types/siteSettings";
import { PRICE_ITEMS } from "@/types/pricing";
import { PROMO_PARAM, PROMO_PARAM_VALUE } from "@/types/promo";

vi.mock("next/headers", () => ({ headers: async () => new Headers({ "x-forwarded-for": "203.0.113.7" }) }));

type Mail = { to: string; subject: string; text: string; html: string; reply_to?: string };
const OWNER = "majitel@example.com";
const CUSTOMER = "zakaznik@example.com";
const ID = "6f1c2f6e-0f0e-4d8e-9a53-0d6b0c7e4a11";
const byznys: Selection = { base: "byznys", pages: 7, items: ["lang"], langs: 1, care: "none", payment: "once", rush: false };
const subscription: Selection = { base: "start", pages: 3, items: [], langs: 0, care: "none", payment: "subscription", rush: false };

let fake: Awaited<ReturnType<typeof startFakeServer>>;
let submitContact: typeof import("@/lib/actions/contact").submitContact;
let sendCalculationEmails: typeof import("@/lib/services/resend/sendCalculationEmails").sendCalculationEmails;
let sendRetryEmail: typeof import("@/lib/services/resend/sendRetryEmail").sendRetryEmail;

const entries = async () =>
  (await fake.requests()).filter((item: { path: string }) => item.path === "/emails") as { body: Mail; headers: Record<string, string>; created?: boolean }[];
const mails = async () => (await entries()).filter((entry) => entry.created).map((entry) => entry.body);
const mailTo = async (to: string) => (await mails()).find((mail) => mail.to === to)!;
const question = (fields: Record<string, string> = {}) => {
  const data = new FormData();
  Object.entries({ elapsedMs: "5000", gdpr: "on", name: "Jan", email: CUSTOMER, topic: "Dotaz", message: "Potřebujeme rezervace.\nJde to?", ...fields })
    .forEach(([key, value]) => data.set(key, value));
  return submitContact(FORM_IDLE, data);
};
const calculation = (selection = byznys, stored = true, email = CUSTOMER) =>
  sendCalculationEmails({ id: ID, email, selection, price: calculate(selection), stored, deadline: startDeadline(10_000) });
// Reads the big amount back from its pictures
const priceOf = (html: string) =>
  [.../<p class="h"[\s\S]*?<\/p>/.exec(html)![0].matchAll(/alt="([^"]*)"/g)].map(([, alt]) => alt).join("");
const checkImages = (html: string) => {
  const images = html.match(/<img[^>]*>/g) ?? [];
  expect(images.length).toBeGreaterThan(0);
  for (const image of images) for (const attribute of ["src", "width", "height", "alt"]) expect(image).toContain(` ${attribute}=`);
};

beforeAll(async () => {
  fake = await startFakeServer();
  const env = testEnv(fake.url);
  assertLocal(env);
  Object.entries({ ...env, APP_ENV: "production" }).forEach(([name, value]) => vi.stubEnv(name, value));
  ({ submitContact } = await import("@/lib/actions/contact"));
  ({ sendCalculationEmails } = await import("@/lib/services/resend/sendCalculationEmails"));
  ({ sendRetryEmail } = await import("@/lib/services/resend/sendRetryEmail"));
});

beforeEach(() => fake.setMode());

afterAll(async () => {
  vi.unstubAllEnvs();
  await fake.close();
});

describe("AC-032.1 calculation e-mails", () => {
  it("say the price in the subject, address the customer formally and offer a reply to both sides", async () => {
    await calculation();
    const customer = await mailTo(CUSTOMER);
    const owner = await mailTo(OWNER);
    expect(customer.subject).toBe("Vaše kalkulace: BYZNYS, 35 800 Kč");
    expect(owner.subject).toBe("Nová kalkulace: BYZNYS, 35 800 Kč");
    expect(customer.html).toContain("https://bobcermak.cz/email/h-kalkulace.png");
    expect(customer.html).toContain("https://bobcermak.cz/email/podpis-3.gif");
    expect(customer.html).toContain("https://bobcermak.cz/email/b-sipka-3.png");
    expect(customer.text).toContain("Bob Čermák Studio");
    expect(customer.text).toContain("30107601");
    expect(customer.html).toContain("linkedin.com/in/");
    expect(customer.html).toContain(`href="mailto:${OWNER}"`);
    expect(customer.html).toContain('href="https://bobcermak.cz/projekty"');
    expect(customer.text).toContain("vám osobně ozvu");
    expect(owner.html).toContain(`href="mailto:${CUSTOMER}"`);
    expect(owner.text).toContain("Odpovědět zákazníkovi");
    expect(owner.text).toContain("Automatická zpráva");
    expect(owner.html).not.toContain("podpis");
    for (const mail of [customer, owner]) expect(`${mail.subject} ${mail.text}`).not.toMatch(/[·–—]|undefined|NaN|tenhle/);
  });

  it("mark a calculation that may not be stored only for the owner", async () => {
    await calculation(byznys, false);
    expect((await mailTo(OWNER)).text).toContain("Neuložená poptávka");
    expect((await mailTo(CUSTOMER)).text).not.toContain("Neuložená poptávka");
  });

  it("show a monthly-only price as the main price", async () => {
    await calculation(subscription);
    const { html, subject } = await mailTo(CUSTOMER);
    expect(subject).toBe("Vaše kalkulace: START, 990 Kč měsíčně");
    expect(priceOf(html)).toBe("990Kč");
  });

  it("shrink a long main price so it stays on one line", async () => {
    const app: Selection = { ...byznys, base: "app", items: [], langs: 0 };
    await calculation(app);
    const { html } = await mailTo(CUSTOMER);
    const size = Number(/class="h" style="[^"]*font-size:(\d+)px/.exec(html)![1]);
    expect(size).toBeLessThan(56);
  });

  it("show a late calculation with its own notice", async () => {
    const lead = {
      id: ID, email: CUSTOMER, created_at: "2026-12-29T10:00:00Z", project_type: "byznys", pages: 7, extras: ["lang"], langs: 1, care: "none",
      payment: "once", rush: false, one_time: 35800, yearly_price: 6000, monthly: 0, price_from: false, savings: [], discount_found_at: null,
    };
    expect(await sendRetryEmail(lead, () => AbortSignal.timeout(4000))).toBe(true);
    const { text, html } = await mailTo(OWNER);
    expect(text).toContain("Opožděná kalkulace");
    expect(text).toContain("35 800 Kč");
    expect(html).toContain("h-bob-kalkulace-2.png");
    checkImages(html);
  });
});

describe("AC-032.2 question e-mails", () => {
  it("send the owner their own e-mail with the details and a reply button, and the customer a confirmation", async () => {
    expect(await question()).toEqual({ status: "sent", confirmationSent: true });
    const [owner, customer] = await mails();
    expect(owner).toMatchObject({ to: OWNER, reply_to: CUSTOMER, subject: `Nový dotaz od ${CUSTOMER}` });
    for (const text of [CUSTOMER, "Jan", "Dotaz", "Potřebujeme rezervace.", "Jde to?", "Odpovědět zákazníkovi"]) expect(owner.text).toContain(text);
    expect(owner.html).toContain(`href="mailto:${CUSTOMER}"`);
    expect(customer).toMatchObject({ to: CUSTOMER, reply_to: OWNER, subject: "Dotaz dorazil, odpovím do 24 hodin" });
    expect(customer.text).toContain("Potřebujeme rezervace.");
    expect(customer.text).toContain("Dobrý den");
    expect(customer.html).toContain('href="https://bobcermak.cz/cenik"');
    expect(customer.text).not.toMatch(/Jan|kámo|tenhle|jsi |[·–—]/);
    const keys = (await entries()).map(({ headers }) => headers["idempotency-key"]);
    expect(keys[0]).toMatch(/^message-[0-9a-f-]{36}-owner$/);
    expect(keys[1]).toBe(keys[0].replace(/owner$/, "customer"));
  });
});

describe("AC-032.3 pictures", () => {
  it("carry their size and a text, and the price is not only in a picture", async () => {
    await calculation();
    await question();
    for (const mail of await mails()) checkImages(mail.html);
    const { html } = await mailTo(CUSTOMER);
    expect(html.replace(/<img[^>]*>/g, "")).toContain("35 800 Kč");
    expect(html).toContain('alt="Vaše cena je tady."');
  });
});

describe("section headings as pictures", () => {
  it("keep their text for blocked pictures and for the plain text version", async () => {
    await calculation();
    await question();
    const [customer, owner] = [await mailTo(CUSTOMER), await mailTo(OWNER)];
    expect(customer.html).toMatch(/<img[^>]*alt="Co se do ceny počítá"[^>]*src="[^"]*n-rozpis-3\.png"/);
    expect(customer.text.toLowerCase()).toContain("co se do ceny počítá");
    expect(customer.text.toLowerCase()).toContain("co bude dál");
    expect(owner.text.toLowerCase()).toContain("co si vybral");
    expect(owner.text).toMatch(/Odpovědět zákazníkovi\s+zakaznik@example\.com/);
    const texts = (await mails()).map((mail) => mail.text.toLowerCase());
    expect(texts.some((text) => text.includes("mezitím si spočítejte cenu."))).toBe(true);
    expect(texts.every((text) => !text.includes("/email/"))).toBe(true);
  });
});

describe("addresses in the text", () => {
  it("are own links in the colour of the text, so Gmail does not turn them blue", async () => {
    await calculation();
    await question();
    for (const { html } of (await mails()).filter((mail) => mail.to === OWNER)) {
      expect(html).toMatch(/<a [^>]*color:#[^>]*><span style="color:#[^>]*>zakaznik@example\.com<\/span><\/a>/);
      expect(html).toMatch(/<a [^>]*color:#[^>]*><span style="color:#[^>]*>bobcermak\.cz<\/span><\/a>/);
      expect(html).not.toContain("color:inherit");
    }
  });
});

describe("AC-032.5 extreme content", () => {
  it("keeps every e-mail small and shows HTML from the visitor as text", async () => {
    const items = PRICE_ITEMS.filter((item) => item.group !== "service" && !("quote" in item) && item.id !== "res-accommodation" && !["logo", "cards", "social"].includes(item.id)).map((item) => item.id);
    await calculation({ ...byznys, pages: 12, items, langs: 3, care: "pece", rush: true });
    const message = `<img src=x onerror=alert(1)> ${"a".repeat(300)} ${"<b>ř</b>".repeat(300)}`.slice(0, MESSAGE_MAX);
    await question({ message });
    for (const mail of await mails()) expect(Buffer.byteLength(mail.html)).toBeLessThan(90_000);
    const { html } = await mailTo(CUSTOMER);
    expect(html).not.toContain("<img src=x");
    expect((await mails()).some((mail) => mail.html.includes("&lt;img src=x"))).toBe(true);
    expect((await mails()).every((mail) => !mail.html.includes("<b>ř</b>"))).toBe(true);
  });

  it("does not let the address add a hidden copy to the reply button", async () => {
    const email = "a@b.cz?bcc=x%40y.cz";
    await question({ email });
    await calculation(byznys, true, email);
    const owners = (await mails()).filter((mail) => mail.to === OWNER);
    expect(owners).toHaveLength(2);
    for (const { html } of owners) {
      expect(html).not.toMatch(/href="[^"]*\?bcc=/);
      expect(html).toContain('href="mailto:a@b.cz%3Fbcc%3Dx%2540y.cz"');
    }
  });
});

describe("AC-032.6 question the owner does not get", () => {
  it("still reaches the owner without the reply address when Resend refuses it", async () => {
    expect(await question({ email: "jan..novak@seznam.cz" })).toMatchObject({ status: "sent" });
    const owner = await mailTo(OWNER);
    expect(owner.reply_to).toBeUndefined();
    expect(owner.text).toContain("jan..novak@seznam.cz");
  });

  it("is an error with the phone and no confirmation when the e-mail to the owner fails", async () => {
    await fake.setMode({ rejectEmail: true });
    const state = await question();
    expect(state).toMatchObject({ status: "failed", kind: "send", message: expect.stringContaining(CONTACT_PHONE) });
    expect((await entries()).map(({ body }) => body.to)).toEqual([OWNER]);
  });
});

describe("AC-032.7 promo", () => {
  it("is shown only to someone who came through it", async () => {
    await question({ [PROMO_PARAM]: PROMO_PARAM_VALUE });
    for (const mail of await mails()) expect(mail.text).toContain(DEFAULT_SITE_SETTINGS.promoClaimLabel);
    expect((await mailTo(OWNER)).subject).toContain(DEFAULT_SITE_SETTINGS.promoSubjectTag);
    expect((await mailTo(OWNER)).text).toContain("nárok");
    expect(DEFAULT_SITE_SETTINGS.promoClaimNote).toContain("máte");
    await fake.setMode();
    await question();
    for (const mail of await mails()) expect(`${mail.subject} ${mail.text}`).not.toContain(DEFAULT_SITE_SETTINGS.promoClaimLabel);
  });
});
