import { expect, test, type Page } from "@playwright/test";
import { quiet } from "../support/forms";
import { FAKE_URL } from "../support/ports.mjs";

type Recorded = { path: string; body: Record<string, unknown> };

const setMode = (mode: Record<string, boolean> = {}) =>
  fetch(`${FAKE_URL}/__mode`, { method: "POST", body: JSON.stringify(mode) });
const sent = async (path: string) => {
  const log: Recorded[] = await (await fetch(`${FAKE_URL}/__log`)).json();
  return log.filter((item) => item.path === path);
};
const openCall = async (page: Page) => {
  await quiet(page);
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: "Domluvit hovor" }).click();
  const dialog = page.getByRole("dialog", { name: "Domluvit hovor" });
  await page.waitForTimeout(1000);
  return {
    dialog,
    phone: dialog.getByRole("textbox", { name: "Telefon" }),
    send: dialog.getByRole("button", { name: /Zavolejte mi|Zkusit znovu/ }),
  };
};

test.beforeEach(() => setMode());

test("AC-016.2 sends the chosen day and time and says it still needs a confirmation", async ({ page }) => {
  const call = await openCall(page);
  await expect(call.dialog.getByRole("radio")).toHaveCount(5);
  await call.dialog.getByRole("radio").nth(1).check();
  await call.dialog.getByRole("slider", { name: "Hodina hovoru" }).press("ArrowRight");
  await call.phone.pressSequentially("777123456");
  await expect(call.phone).toHaveValue("777 123 456");
  await page.screenshot({ path: test.info().outputPath("call-window.png") });
  await call.send.click();
  const done = page.getByRole("dialog", { name: "Těším se." });
  await expect(done).toContainText("v 17:30");
  await expect(done).toContainText("Čas ještě potvrdím");
  const [row] = await sent("/rest/v1/messages");
  expect(row.body).toMatchObject({ source: "hovor", phone: "+420777123456" });
  expect(await sent("/emails")).toHaveLength(1);
});

test("the hero button opens the same window, which asks for the phone", async ({ page }) => {
  await quiet(page);
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  await page.locator("#hero").getByRole("button", { name: /20min hovor/ }).click();
  const dialog = page.getByRole("dialog", { name: "Domluvit hovor" });
  await dialog.getByRole("button", { name: "Zavolejte mi" }).click();
  await expect(dialog.getByRole("alert").filter({ hasText: /\S/ })).toContainText("Doplňte telefon");
  await page.screenshot({ path: test.info().outputPath("call-error.png") });
  await dialog.getByRole("button", { name: "Zavřít" }).click();
  await expect(dialog).toBeHidden();
  expect(await sent("/rest/v1/messages")).toHaveLength(0);
});

test("a starter button begins the topic and replaces what was there", async ({ page }) => {
  const call = await openCall(page);
  const about = call.dialog.getByRole("textbox", { name: /O čem si promluvíme/ });
  await call.dialog.getByRole("button", { name: "Nový web" }).click();
  await expect(about).toHaveValue("Nový web pro ");
  await call.dialog.getByRole("button", { name: "Systém" }).click();
  await expect(about).toHaveValue("Systém na ");
  await about.fill("Kavárna");
  await call.dialog.getByRole("button", { name: "Nový web" }).click();
  await expect(about).toHaveValue("Nový web pro ");
  const [form, field] = [(await call.dialog.locator("form").boundingBox())!, (await about.boundingBox())!];
  expect(field.x + field.width).toBeLessThan(form.x + form.width);
  expect((await call.send.boundingBox())!.y + 50).toBeLessThan(page.viewportSize()!.height);
  await page.screenshot({ path: test.info().outputPath("call-starters.png") });
});

test("the window closes when its link or the back button leads to another page", async ({ page }) => {
  const call = await openCall(page);
  await call.dialog.getByRole("link", { name: "Osobní údaje" }).click();
  await expect(call.dialog).toHaveCount(0);
  await expect(page).toHaveURL(/zasady-ochrany-osobnich-udaju$/);
  await page.evaluate(() => window.dispatchEvent(new Event("bc-call")));
  await expect(call.dialog).toBeVisible();
  await page.goBack();
  await expect(call.dialog).toHaveCount(0);
  await expect(page).toHaveURL(/\/$/);
  await expect(page.locator("html")).not.toHaveCSS("overflow", "hidden");
});

test("AC-016.3 keeps the data and offers phone and e-mail when it fails", async ({ page }) => {
  await setMode({ rejectEmail: true });
  const call = await openCall(page);
  await call.phone.fill("777123456");
  await call.send.click();
  await expect(call.dialog.getByRole("alert").filter({ hasText: /\S/ })).toContainText("+420 774 377 630");
  await expect(call.dialog.getByRole("link", { name: "Zavolat" })).toBeVisible();
  await expect(call.dialog.getByRole("link", { name: "Napsat e-mail" })).toBeVisible();
  await expect(call.phone).toHaveValue("777 123 456");
  await page.screenshot({ path: test.info().outputPath("call-failed.png") });
  await setMode();
  await call.send.click();
  await expect(page.getByRole("dialog", { name: "Těším se." })).toBeVisible();
});

test.describe("closing a window by a click beside it", () => {
  test.use({ contextOptions: { reducedMotion: "no-preference" } });

  test("the brush leaves no lime strip of the window behind", async ({ page }) => {
    await quiet(page);
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    const dialog = page.getByRole("dialog", { name: "Domluvit hovor" });
    const brushed: string[] = [];
    for (let closing = 0; closing < 5; closing++) {
      await page.getByRole("button", { name: "Domluvit hovor" }).click();
      await page.waitForTimeout(1300);
      await page.mouse.click(5, 5);
      await expect(dialog).toBeHidden();
      brushed.push(
        ...(await page.evaluate(() =>
          [...document.querySelectorAll("[data-ghost]")]
            .filter((ghost) => ghost.querySelector(":scope > [data-brush]"))
            .flatMap((ghost) => ghost.getAnimations())
            .map((animation) => String((animation.effect as KeyframeEffect).getKeyframes().at(-1)!.clipPath))
        ))
      );
      await expect(page.locator("[data-ghost]")).toHaveCount(0);
    }
    expect(brushed).toHaveLength(1);
    const across = brushed[0].replace(/^polygon\(|\)$/g, "").split(",").map((point) => parseFloat(point));
    expect(Math.min(...across)).toBeGreaterThanOrEqual(100);
  });
});

test.describe("the drawn cursor", () => {
  test.use({ contextOptions: { reducedMotion: "no-preference" } });
  test.skip(({ isMobile }) => isMobile, "needs a mouse");

  test("turns lime when the sky under it turns to night", async ({ page }) => {
    const { dialog } = await openCall(page);
    const sky = (await dialog.locator("[data-sky]").boundingBox())!;
    const cursor = page.locator("[data-cursor]");
    await page.mouse.move(sky.x + sky.width * 0.86, sky.y + 300, { steps: 4 });
    await expect(cursor).not.toHaveAttribute("data-dark");
    await page.mouse.down();
    await page.mouse.up();
    await expect(cursor).toHaveAttribute("data-dark", "");
    await page.waitForTimeout(1500);
    await page.screenshot({ path: test.info().outputPath("call-night.png") });
  });

  test("lies over a window that opened while the mouse was away", async ({ page }) => {
    await quiet(page);
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    await page.mouse.move(600, 400);
    await expect(page.locator("html")).toHaveAttribute("data-mouse", "drawn");
    await page.evaluate(() => document.documentElement.dispatchEvent(new PointerEvent("pointerleave")));
    await page.locator("#hero").getByRole("button", { name: /20min hovor/ }).press("Enter");
    await expect(page.getByRole("dialog", { name: "Domluvit hovor" })).toBeVisible();
    await page.waitForTimeout(1500);
    const spot = { x: 1120, y: 212 };
    await page.mouse.move(spot.x, spot.y, { steps: 4 });
    await page.waitForTimeout(600);
    const clip = { x: spot.x - 24, y: spot.y - 24, width: 48, height: 48 };
    const withCursor = await page.screenshot({ clip });
    await page.addStyleTag({ content: "[data-cursor] { visibility: hidden }" });
    expect(withCursor.equals(await page.screenshot({ clip }))).toBe(false);
  });
});

test.describe("the magnifier", () => {
  test.use({ contextOptions: { reducedMotion: "no-preference" } });

  test("drives away from the call button under the cursor", async ({ page, isMobile }) => {
    test.skip(isMobile, "a finger does not hover");
    await quiet(page);
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    const button = page.locator("#hero [data-actions]").getByRole("button", { name: /20min hovor/ });
    const glass = page.locator("#hero [data-glass]");
    await expect(glass).toBeVisible({ timeout: 15_000 });
    await page.waitForTimeout(2000);
    await button.hover();
    const edge = (await button.boundingBox())!;
    const beside = async () => {
      const lens = (await glass.boundingBox())!;
      const aside = lens.x + lens.width < edge.x || lens.x > edge.x + edge.width;
      return aside && Math.abs(lens.y + lens.height / 2 - edge.y - edge.height / 2) < lens.height / 2;
    };
    await expect.poll(beside, { timeout: 5000 }).toBe(true);
  });
});