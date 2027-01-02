import { expect, test } from "@playwright/test";
import { FAKE_URL } from "../support/ports.mjs";
import { fillCalculator, fillQuestion, sendCalculation, sendQuestion } from "../support/forms";

type Recorded = { path: string; headers: Record<string, string>; body: Record<string, unknown> };

const setMode = (mode: Record<string, boolean> = {}) =>
  fetch(`${FAKE_URL}/__mode`, { method: "POST", body: JSON.stringify(mode) });
const sent = async (path: string) => {
  const log: Recorded[] = await (await fetch(`${FAKE_URL}/__log`)).json();
  return log.filter((item) => item.path === path);
};
const recipients = async () => (await sent("/emails")).map((item) => item.body.to);

const forms = [
  { name: "calculation", fill: fillCalculator, button: sendCalculation, table: "/rest/v1/leads", heading: "Mám to.", copy: "Kopie s cenou jde i na váš e-mail.", failed: "Nepodařilo se to odeslat" },
  { name: "question", fill: fillQuestion, button: sendQuestion, table: "/rest/v1/messages", heading: "Mám to.", copy: "Kopii dotazu máte", failed: "Nepodařilo se to odeslat" },
];

test.beforeEach(() => setMode());

test("builds the page from the local server, not the real database", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("bc-consent-v1", JSON.stringify({ analytics: "denied" })));
  await page.goto("/");
  await expect(page.getByRole("dialog", { name: /k ceně/ })).toContainText("Test");
  await expect(page.locator('meta[name="app-env"]')).toHaveAttribute("content", "test");
});

for (const form of forms) {
  test.describe(form.name, () => {
    test("is stored and mailed to the customer and the owner", async ({ page }) => {
      const section = await form.fill(page);
      await form.button(section).click();
      const dialog = page.getByRole("dialog");
      await expect(dialog.getByRole("heading", { name: form.heading })).toBeVisible();
      await expect(dialog).toContainText(form.copy);
      const [row, ...others] = await sent(form.table);
      expect(others).toHaveLength(0);
      expect(row.body.email).toBe("zakaznik@example.com");
      expect(row.headers.apikey).toBe("test-anon-key");
      expect(row.headers["content-profile"]).toBe("test");
      expect(await recipients()).toEqual(["majitel@example.com", "majitel@example.com"]);
      const subjects = (await sent("/emails")).map((item) => String(item.body.subject));
      expect(subjects.some((subject) => /^\[ZKOUŠKA\] .+ \(pro zakaznik@example\.com\)$/.test(subject))).toBe(true);
      expect((await sent("/emails"))[0].headers.authorization).toBe("Bearer re_test_key");
    });

    test("points at an invalid e-mail and sends nothing", async ({ page }) => {
      const section = await form.fill(page, "neplatny");
      await form.button(section).click();
      await expect(section.getByRole("alert").filter({ hasText: /\S/ })).toBeVisible();
      expect(await sent(form.table)).toHaveLength(0);
      expect(await recipients()).toEqual([]);
    });

    test("still reaches the owner when the write is rejected", async ({ page }) => {
      await setMode({ rejectDb: true });
      const section = await form.fill(page);
      await form.button(section).click();
      await expect(page.getByRole("dialog")).toContainText(form.copy);
      expect(await recipients()).toContain("majitel@example.com");
    });

    if (form.name === "calculation") {
      test("says the confirmation failed when the e-mail is rejected", async ({ page }) => {
        await setMode({ rejectEmail: true });
        const section = await form.fill(page);
        await form.button(section).click();
        await expect(page.getByRole("dialog")).toContainText("Kopie na e-mail neodešla, ozvu se i tak.");
        expect(await sent(form.table)).toHaveLength(1);
      });
    } else {
      test("says the question was not delivered when the e-mail is rejected and keeps the text", async ({ page }) => {
        await setMode({ rejectEmail: true });
        const section = await form.fill(page);
        await form.button(section).click();
        const dialog = page.getByRole("dialog");
        await expect(dialog).toContainText("Nepodařilo se to odeslat");
        await expect(section.getByRole("textbox", { name: "Na co se chcete zeptat" })).toHaveValue("Potřebuju web.");
        expect(await sent(form.table)).toHaveLength(1);
        expect(await sent("/emails")).toHaveLength(1);
      });
    }

    test("shows an error when nothing gets through", async ({ page }) => {
      await setMode({ rejectDb: true, rejectEmail: true });
      const section = await form.fill(page);
      await form.button(section).click();
      await expect(page.getByRole("dialog").getByRole("heading", { name: form.failed })).toBeVisible();
    });

    test("is sent once on a double click", async ({ page }) => {
      const section = await form.fill(page);
      await form.button(section).dblclick();
      await expect(page.getByRole("dialog")).toBeVisible();
      await page.waitForTimeout(1000);
      expect(await sent(form.table)).toHaveLength(1);
      expect(await sent("/emails")).toHaveLength(2);
    });
  });
}

test("stores the calculation with the price shown on the page", async ({ page }) => {
  const section = await fillCalculator(page);
  await expect(section.getByRole("status").filter({ hasText: "Jednorázově 35 800 Kč" })).toBeAttached();
  await sendCalculation(section).click();
  await expect(page.getByRole("dialog")).toContainText("BYZNYS, 35 800 Kč.");
  const [row] = await sent("/rest/v1/leads");
  expect(row.body).toMatchObject({ project_type: "byznys", extras: ["blog"], one_time: 35800, yearly_price: 6000 });
  expect(row.body.name ?? null).toBeNull();
});