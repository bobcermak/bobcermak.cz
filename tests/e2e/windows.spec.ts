import { expect, test, type Page } from "@playwright/test";
import { FAKE_URL } from "../support/ports.mjs";
import { fillQuestion, sendQuestion } from "../support/forms";

const setMode = (mode: Record<string, boolean> = {}) =>
  fetch(`${FAKE_URL}/__mode`, { method: "POST", body: JSON.stringify(mode) });
const confirmation = (page: Page) => page.getByRole("dialog", { name: "Mám to." });
const failure = (page: Page) => page.getByRole("dialog", { name: "Nepodařilo se to odeslat" });
const offer = (page: Page) => page.getByRole("dialog", { name: /k ceně/ });
const cookies = (page: Page) => page.getByRole("region", { name: "Cookies" });
const wake = (page: Page) => page.evaluate(() => window.dispatchEvent(new Event("scroll")));
const decided = (page: Page) =>
  page.addInitScript(() => localStorage.setItem("bc-consent-v1", JSON.stringify({ analytics: "denied" })));

test.beforeEach(() => setMode());

test("shows the confirmation only after the server accepted the message", async ({ page }) => {
  const section = await fillQuestion(page);
  await sendQuestion(section).click();
  await expect(confirmation(page)).toContainText(/na zakaznik@example\.com\..*Kopii dotazu máte v e-mailu/);
  await expect(confirmation(page).getByRole("heading")).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(confirmation(page)).toHaveCount(0);
  await expect(sendQuestion(section)).toBeFocused();
});

test("takes the visitor back after ten seconds unless they want to stay", async ({ page }) => {
  await page.clock.install();
  const send = async () => {
    const section = await fillQuestion(page);
    await page.clock.runFor(1000);
    await sendQuestion(section).click();
    await expect(confirmation(page)).toContainText("Za 10 s vás vrátím na web.");
  };
  await send();
  await page.clock.runFor(8000);
  await expect(confirmation(page)).toBeVisible();
  await page.clock.runFor(6000);
  await expect(confirmation(page)).toHaveCount(0);
  await send();
  await confirmation(page).getByRole("button", { name: "Zůstat tady" }).click();
  await page.clock.runFor(30_000);
  await expect(confirmation(page)).toBeVisible();
});

test("keeps the form and offers a retry when the e-mail service is down", async ({ page }) => {
  await setMode({ rejectEmail: true });
  const section = await fillQuestion(page);
  await sendQuestion(section).click();
  await expect(failure(page)).toContainText("+420");
  await expect(failure(page).getByRole("link", { name: /@/ })).toBeVisible();
  await expect(confirmation(page)).toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect(failure(page)).toHaveCount(0);
  await expect(section.getByRole("alert").filter({ hasText: /\S/ })).toContainText("nepodařilo");
  await expect(section.getByRole("textbox", { name: "Na co se chcete zeptat" })).toHaveValue("Potřebuju web.");
  await sendQuestion(section).click();
  await expect(failure(page)).toBeVisible();
  await setMode();
  await failure(page).getByRole("button", { name: "Zkusit znovu" }).click();
  await expect(confirmation(page)).toBeVisible();
});

test("treats a lost connection as a failure, not as sent", async ({ page }) => {
  const section = await fillQuestion(page);
  await page.route("**/*", (route) => (route.request().method() === "POST" ? route.abort() : route.fallback()));
  await sendQuestion(section).click();
  await expect(failure(page)).toBeVisible();
  await expect(confirmation(page)).toHaveCount(0);
  await expect(section.getByRole("textbox", { name: "Na co se chcete zeptat" })).toHaveValue("Potřebuju web.");
});

test("keeps the offer back until cookies are answered, then shows it once a visit", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  await wake(page);
  await expect(cookies(page)).toBeVisible();
  await expect(offer(page)).toHaveCount(0);
  await cookies(page).getByRole("button", { name: "Ne, jen nezbytné" }).click();
  await expect(page.getByText("Dobře, nic neměřím.")).toBeVisible();
  await expect(offer(page)).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(offer(page)).toHaveCount(0);
  await page.reload();
  await page.waitForTimeout(2000);
  await expect(offer(page)).toHaveCount(0);
});

test("does not put the offer over a half filled form", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("region", { name: "Máte dotaz?" }).getByRole("textbox", { name: "Jméno" }).fill("Test");
  await cookies(page).getByRole("button", { name: "Ano, můžete" }).click();
  await page.waitForTimeout(2500);
  await expect(offer(page)).toHaveCount(0);
});

test("opens the calculator with the claim from the offer", async ({ page }) => {
  await decided(page);
  await page.goto("/");
  await offer(page).getByRole("link").click();
  await expect(page).toHaveURL(/sleva=5/);
  await expect(offer(page)).toHaveCount(0);
});
test("hides the address on the confirmation from session recording", async ({ page }) => {
  const section = await fillQuestion(page);
  await sendQuestion(section).click();
  await expect(confirmation(page)).toHaveAttribute("data-clarity-mask", "true");
});

test.describe("with motion", () => {
  test.use({ contextOptions: { reducedMotion: "no-preference" } });

  test("sends once when Enter is pressed again while the screen is painted", async ({ page }) => {
    const section = await fillQuestion(page);
    await sendQuestion(section).focus();
    await page.keyboard.press("Enter");
    await expect(page.locator("[data-cover]")).toBeAttached();
    await page.keyboard.press("Enter");
    await expect(confirmation(page)).toBeVisible();
    await page.waitForTimeout(1000);
    const log: { path: string }[] = await (await fetch(`${FAKE_URL}/__log`)).json();
    expect(log.filter((item) => item.path === "/rest/v1/messages")).toHaveLength(1);
  });

  test("drops the closing cross when a window opens under a still mouse", async ({ page }, info) => {
    test.skip(info.project.name === "mobil", "needs a mouse");
    await setMode({ rejectEmail: true });
    const section = await fillQuestion(page);
    await page.mouse.move(720, 440, { steps: 3 });
    await sendQuestion(section).focus();
    await page.keyboard.press("Enter");
    await expect(failure(page)).toBeVisible();
    await page.waitForTimeout(2500);
    await expect(page.locator("[data-cursor]")).not.toHaveAttribute("data-cursor", "cross");
  });
});