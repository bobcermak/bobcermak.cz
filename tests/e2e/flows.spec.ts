import { expect, test, type Locator, type Page } from "@playwright/test";
import { FAKE_URL } from "../support/ports.mjs";

type Recorded = { path: string; headers: Record<string, string>; body: Record<string, unknown> };

const setMode = (mode: Record<string, boolean> = {}) =>
  fetch(`${FAKE_URL}/__mode`, { method: "POST", body: JSON.stringify(mode) });
const sent = async (path: string) => {
  const log: Recorded[] = await (await fetch(`${FAKE_URL}/__log`)).json();
  return log.filter((item) => item.path === path);
};
const recipients = async () => (await sent("/emails")).map((item) => item.body.to);

// Opens the home page with analytics already refused and waits past the bot time limit
const open = async (page: Page, region: string) => {
  await page.addInitScript(() => localStorage.setItem("bc-consent-v1", JSON.stringify({ analytics: "denied" })));
  await page.goto("/");
  const section = page.getByRole("region", { name: region });
  await section.scrollIntoViewIfNeeded();
  await page.waitForTimeout(1000);
  return section;
};
const fillCalculator = async (page: Page, email = "zakaznik@example.com") => {
  const section = await open(page, "Kalkulačka ceny");
  await section.getByRole("button", { name: /Blog/ }).click();
  await section.getByRole("textbox", { name: "Jméno" }).fill("Test");
  await section.getByRole("textbox", { name: "E-mail" }).fill(email);
  await section.getByText("Souhlasím se zpracováním").click();
  return section;
};
const fillQuestion = async (page: Page, email = "zakaznik@example.com") => {
  const section = await open(page, "Spolupráce a dotazy");
  await section.getByRole("textbox", { name: "Jméno" }).fill("Test");
  await section.getByRole("textbox", { name: "E-mail" }).fill(email);
  await section.getByRole("textbox", { name: "Zpráva" }).fill("Potřebuju web.");
  await section.getByText("Souhlasím se zpracováním").click();
  return section;
};
const sendCalculation = (section: Locator) =>
  section.getByRole("button", { name: "Odeslat poptávku a zobrazit rozpad ceny" });
const sendQuestion = (section: Locator) => section.getByRole("button", { name: "Odeslat zprávu" });

const forms = [
  { name: "calculation", fill: fillCalculator, button: sendCalculation, table: "/rest/v1/leads" },
  { name: "question", fill: fillQuestion, button: sendQuestion, table: "/rest/v1/messages" },
];

test.beforeEach(() => setMode());

test("builds the page from the local server, not the real database", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("Test", { exact: true }).first()).toBeAttached();
});

for (const form of forms) {
  test.describe(form.name, () => {
    test("is stored and mailed to the customer and the owner", async ({ page }) => {
      const section = await form.fill(page);
      await form.button(section).click();
      const dialog = page.getByRole("dialog");
      await expect(dialog.getByRole("heading", { name: "Díky, Test!" })).toBeVisible();
      await expect(dialog).toContainText("letí na");
      const [row, ...others] = await sent(form.table);
      expect(others).toHaveLength(0);
      expect(row.body.email).toBe("zakaznik@example.com");
      expect(row.headers.apikey).toBe("test-anon-key");
      expect(await recipients()).toEqual(["zakaznik@example.com", "majitel@example.com"]);
      expect((await sent("/emails"))[0].headers.authorization).toBe("Bearer re_test_key");
    });

    test("points at an invalid e-mail and sends nothing", async ({ page }) => {
      const section = await form.fill(page, "neplatny");
      await form.button(section).click();
      await expect(section.getByRole("alert")).toBeVisible();
      expect(await sent(form.table)).toHaveLength(0);
      expect(await recipients()).toEqual([]);
    });

    test("still reaches the owner when the write is rejected", async ({ page }) => {
      await setMode({ rejectDb: true });
      const section = await form.fill(page);
      await form.button(section).click();
      await expect(page.getByRole("dialog")).toContainText("letí na");
      expect(await recipients()).toContain("majitel@example.com");
    });

    test("says the confirmation failed when the e-mail is rejected", async ({ page }) => {
      await setMode({ rejectEmail: true });
      const section = await form.fill(page);
      await form.button(section).click();
      await expect(page.getByRole("dialog")).toContainText("Potvrzovací e-mail se ale nepodařilo odeslat");
      expect(await sent(form.table)).toHaveLength(1);
    });

    test("shows an error when nothing gets through", async ({ page }) => {
      await setMode({ rejectDb: true, rejectEmail: true });
      const section = await form.fill(page);
      await form.button(section).click();
      await expect(page.getByRole("dialog").getByRole("heading", { name: "Tohle se nepovedlo" })).toBeVisible();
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
  await expect(section.getByText("29 000 až 34 000 Kč")).toBeVisible();
  await sendCalculation(section).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  const [row] = await sent("/rest/v1/leads");
  expect(row.body.price_label).toBe("29 000 až 34 000 Kč");
});