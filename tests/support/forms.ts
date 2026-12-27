import type { Locator, Page } from "@playwright/test";

// Opens the home page with analytics refused and the promo window hidden, then waits past the bot time limit
export const open = async (page: Page, region: string) => {
  await page.addInitScript(() => localStorage.setItem("bc-consent-v1", JSON.stringify({ analytics: "denied" })));
  await page.goto("/");
  await page.addStyleTag({ content: 'aside[aria-label="Nabídka slevy"] { display: none !important }' });
  const section = page.getByRole("region", { name: region });
  await section.scrollIntoViewIfNeeded();
  await page.waitForTimeout(1000);
  return section;
};
export const fillCalculator = async (page: Page, email = "zakaznik@example.com") => {
  const section = await open(page, "Kalkulačka ceny");
  await section.getByRole("button", { name: /Blog/ }).click();
  await section.getByRole("textbox", { name: "Jméno" }).fill("Test");
  await section.getByRole("textbox", { name: "E-mail" }).fill(email);
  await section.getByText("Souhlasím se zpracováním").click();
  return section;
};
export const fillQuestion = async (page: Page, email = "zakaznik@example.com") => {
  const section = await open(page, "Spolupráce a dotazy");
  await section.getByRole("textbox", { name: "Jméno" }).fill("Test");
  await section.getByRole("textbox", { name: "E-mail" }).fill(email);
  await section.getByRole("textbox", { name: "Zpráva" }).fill("Potřebuju web.");
  await section.getByText("Souhlasím se zpracováním").click();
  return section;
};
export const sendCalculation = (section: Locator) =>
  section.getByRole("button", { name: "Odeslat poptávku a zobrazit rozpad ceny" });
export const sendQuestion = (section: Locator) => section.getByRole("button", { name: "Odeslat zprávu" });