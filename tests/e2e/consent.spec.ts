import { expect, test, type Page } from "@playwright/test";

const banner = (page: Page) => page.getByRole("dialog", { name: "Cookies" });
const wake = (page: Page) => page.evaluate(() => window.dispatchEvent(new Event("scroll")));

test("an answer in one tab holds in every other open tab and page", async ({ page, context }) => {
  const shown = await context.newPage();
  const waiting = await context.newPage();
  for (const tab of [page, shown, waiting]) await tab.goto("/");
  for (const tab of [page, shown]) {
    await wake(tab);
    await expect(banner(tab)).toBeVisible();
  }
  await banner(page).getByRole("button", { name: "Přijmout vše" }).click();
  await expect(banner(page)).toHaveCount(0);
  await expect(banner(shown)).toHaveCount(0);
  await wake(waiting);
  await waiting.waitForTimeout(1500);
  await expect(banner(waiting)).toHaveCount(0);
  await page.goto("/projekty");
  await wake(page);
  await page.waitForTimeout(1500);
  await expect(banner(page)).toHaveCount(0);
});