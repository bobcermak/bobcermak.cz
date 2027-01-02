import type { Locator, Page } from "@playwright/test";

// Answers the cookie bar and marks the offer as seen, so neither covers the page
export const quiet = (page: Page) =>
  page.addInitScript(() => {
    localStorage.setItem("bc-consent-v1", JSON.stringify({ analytics: "denied" }));
    sessionStorage.setItem("bc-promo-first-five-v1", "1");
  });
// Opens the home page with nothing over it, then waits past the bot time limit
export const open = async (page: Page, region: string) => {
  await quiet(page);
  await page.goto("/");
  const section = page.getByRole("region", { name: region });
  await section.scrollIntoViewIfNeeded();
  await page.waitForTimeout(1000);
  return section;
};
// Goes from the first step straight to sending with the blog added to BYZNYS
export const fillCalculator = async (page: Page, email = "zakaznik@example.com") => {
  const section = await open(page, "Kalkulačka ceny");
  await section.getByRole("button", { name: "Pokračovat na funkce" }).click();
  await section.getByRole("checkbox", { name: /Blog/ }).check();
  await section.getByRole("button", { name: "Rozsah doladíme spolu, poslat rovnou" }).click();
  await section.getByRole("textbox", { name: "E-mail" }).fill(email);
  await section.getByRole("checkbox", { name: /Souhlasím se zpracováním/ }).check();
  return section;
};
export const fillQuestion = async (page: Page, email = "zakaznik@example.com") => {
  const section = await open(page, "Máte dotaz?");
  await section.getByRole("textbox", { name: "Jméno" }).fill("Test");
  await section.getByRole("textbox", { name: "E-mail nebo telefon" }).fill(email);
  await section.getByRole("textbox", { name: "Na co se chcete zeptat" }).fill("Potřebuju web.");
  return section;
};
export const sendCalculation = (section: Locator) => section.getByRole("button", { name: "Poslat kalkulaci" });
export const sendQuestion = (section: Locator) => section.getByRole("button", { name: "Poslat dotaz" });