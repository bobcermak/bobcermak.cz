import { expect, test, type Locator, type Page } from "@playwright/test";
import { open } from "../support/forms";
import { FAKE_URL } from "../support/ports.mjs";

const start = (page: Page) => open(page, "Kalkulačka ceny");
const radio = (section: Locator, name: string | RegExp) => section.getByRole("radio", { name });
const press = (section: Locator, name: string) => section.getByRole("button", { name, exact: true }).click();
const toScope = async (section: Locator) => {
  await press(section, "Pokračovat na funkce");
  await press(section, "Pokračovat na rozsah");
};
const pickInPanel = async (page: Page, need: RegExp) => {
  if ((page.viewportSize()?.width ?? 0) < 900) await page.getByRole("button", { name: "Otevřít menu" }).click();
  await page.locator("header, dialog[open]").getByRole("button", { name: "Spočítat cenu" }).last().click();
  const panel = page.getByRole("dialog", { name: "Rychlá kalkulačka" });
  await panel.getByRole("radio", { name: need }).check();
  await page.keyboard.press("Escape");
  await expect(panel).toBeHidden();
};

test.beforeEach(() => fetch(`${FAKE_URL}/__mode`, { method: "POST", body: "{}" }));

test("the offer of BYZNYS and the confirmation name both the monthly and the one-time price", async ({ page }) => {
  const section = await start(page);
  await radio(section, "START").check();
  await toScope(section);
  await radio(section, /^Měsíčně/).check();
  await radio(section, /^12/).click();
  await expect(section.getByRole("status").filter({ hasText: "už umí jen BYZNYS" })).toContainText("stojí 1 990 Kč měsíčně a jednorázově od 12 000 Kč za stránky navíc");
  await press(section, "Přejít na BYZNYS");
  await press(section, "Poslat s touto cenou");
  await section.getByRole("textbox", { name: "E-mail" }).fill("jan@vasefirma.cz");
  await section.getByRole("checkbox", { name: /Souhlasím/ }).check();
  await press(section, "Poslat kalkulaci");
  await expect(page.getByRole("dialog")).toContainText("BYZNYS, od 12 000 Kč a 1 990 Kč měsíčně.");
});

test("a notice never outlives a choice made in the panel", async ({ page }) => {
  const section = await start(page);
  await toScope(section);
  await radio(section, /^Měsíčně/).check();
  await section.getByRole("button", { name: "2. Funkce" }).click();
  await section.getByRole("checkbox", { name: /Online rezervace termínů/ }).check();
  const notice = section.getByText("Platbu jsem přepnul na jednorázovou.");
  await expect(notice).toBeVisible();
  await pickInPanel(page, /Chci značku/);
  await expect(radio(section, "Chci značku")).toBeChecked();
  await expect(notice).toHaveCount(0);
});

test("the offer of BYZNYS counts with the found discount", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("bc-discount-v1", `${Date.now()}.${"A".repeat(43)}`));
  const section = await start(page);
  await radio(section, "START").check();
  await toScope(section);
  await radio(section, "5 stránek").click();
  await expect(section.getByRole("status").filter({ hasText: "už umí jen BYZNYS" })).toContainText("je o 19 000 Kč dražší");
});