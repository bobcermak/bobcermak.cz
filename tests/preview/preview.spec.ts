import { expect, test, type Page } from "@playwright/test";
import { SITE_ROUTES } from "../../types/site";
import { fillCalculator, fillQuestion, sendCalculation, sendQuestion } from "../support/forms";

const EMAIL = "zkouska@example.com";
const isTestBuild = (page: Page) => expect(page.locator('meta[name="app-env"]')).toHaveAttribute("content", "test");

for (const { path } of SITE_ROUTES) {
  test(`loads ${path}`, async ({ page }) => {
    expect((await page.goto(path))?.ok()).toBe(true);
    await isTestBuild(page);
  });
}

for (const { name, fill, button } of [
  { name: "calculation", fill: fillCalculator, button: sendCalculation },
  { name: "question", fill: fillQuestion, button: sendQuestion },
]) {
  test(`sends one ${name}`, async ({ page }) => {
    const section = await fill(page, EMAIL);
    await isTestBuild(page);
    await button(section).click();
    await expect(page.getByRole("dialog")).toContainText(EMAIL);
  });
}