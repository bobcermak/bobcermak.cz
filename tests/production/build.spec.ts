import { expect, test } from "@playwright/test";
import { FAKE_URL } from "../support/ports.mjs";
import { fillCalculator, sendCalculation } from "../support/forms";

type Recorded = { path: string; headers: Record<string, string>; body: Record<string, string> };

test("the live build writes to the public schema and mails the customer", async ({ page }) => {
  await fetch(`${FAKE_URL}/__mode`, { method: "POST", body: "{}" });
  const section = await fillCalculator(page);
  await expect(page.locator('meta[name="app-env"]')).toHaveAttribute("content", "production");
  await sendCalculation(section).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  const log: Recorded[] = await (await fetch(`${FAKE_URL}/__log`)).json();
  const [row] = log.filter((item) => item.path === "/rest/v1/leads");
  expect(row.headers["content-profile"]).toBe("public");
  const mails = log.filter((item) => item.path === "/emails").map((item) => item.body);
  expect(mails.map((mail) => mail.to).sort()).toEqual(["majitel@example.com", "zakaznik@example.com"]);
  expect(mails.filter((mail) => mail.subject.includes("[ZKOUŠKA]"))).toEqual([]);
});

test("AC-002.10 the health address reports a long waiting calculation and then recovers", async ({ request }) => {
  test.setTimeout(100_000);
  const status = async () => (await request.get("/api/health/leads")).status();
  await fetch(`${FAKE_URL}/__mode`, { method: "POST", body: JSON.stringify({ leadAge: 61 }) });
  await fetch(`${FAKE_URL}/rest/v1/leads`, { method: "POST", body: JSON.stringify({ id: crypto.randomUUID(), pricing_version: "x" }) });
  expect(await status()).toBe(503);
  await fetch(`${FAKE_URL}/__mode`, { method: "POST", body: "{}" });
  expect(await status()).toBe(503);
  await expect.poll(status, { timeout: 75_000, intervals: [5_000] }).toBe(200);
});