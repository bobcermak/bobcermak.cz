import { expect, test } from "@playwright/test";
import { quiet } from "../support/forms";

test.use({ contextOptions: { reducedMotion: "no-preference" } });
test.beforeEach(async ({ page }) => {
  await quiet(page);
  await page.goto("/");
  await page.waitForLoadState("networkidle");
});

test("the menu button, the links and the pencil arrive on the first load", async ({ page, isMobile }) => {
  await page.addInitScript(() => {
    const seen = { button: new Set<string>(), links: new Set<string>(), pencil: new Set<string>() };
    Object.assign(window, { seen });
    const read = () => {
      const button = document.querySelector("header button[aria-label='Otevřít menu']");
      const link = document.querySelector("header nav > *");
      const pencil = document.querySelector<HTMLElement>("[data-line-tip]");
      if (button) seen.button.add(getComputedStyle(button).transform);
      if (link) seen.links.add(getComputedStyle(link).transform);
      if (pencil) seen.pencil.add(pencil.style.transform);
      requestAnimationFrame(read);
    };
    requestAnimationFrame(read);
  });
  await page.reload();
  await page.waitForTimeout(3500);
  const steps = await page.evaluate(() => {
    const { seen } = window as unknown as { seen: Record<string, Set<string>> };
    return Object.fromEntries(Object.entries(seen).map(([name, values]) => [name, values.size]));
  });
  expect(steps.button).toBeGreaterThan(8);
  if (!isMobile) {
    expect(steps.links).toBeGreaterThan(8);
    expect(steps.pencil).toBeGreaterThan(8);
  }
  await expect(page.getByRole("button", { name: "Otevřít menu" })).toHaveCSS("transform", /^(none|matrix\(1, 0, 0, 1, 0, 0\))$/);
});

test("the case study mockup waits until it is seen, then straightens up", async ({ page }) => {
  const picture = page.locator("[data-case-picture]");
  const turn = () => picture.locator("img").evaluate((image) => Math.abs(new DOMMatrix(getComputedStyle(image).transform).b));
  const place = (share: number) =>
    picture.evaluate((box, at) => window.scrollBy({ top: box.getBoundingClientRect().top - innerHeight + (box as HTMLElement).offsetHeight * at, behavior: "instant" }), share);
  await place(0.15);
  await page.waitForTimeout(1200);
  await place(0.15);
  await page.waitForTimeout(800);
  expect(await turn()).toBeGreaterThan(0.1);
  await place(1.8);
  await page.waitForTimeout(150);
  await page.screenshot({ path: test.info().outputPath("mockup-moving.png") });
  await expect.poll(turn, { timeout: 5000 }).toBeLessThan(0.001);
});

test("a white line draws itself around the web address", async ({ page }) => {
  const section = page.locator("#lupa");
  const field = section.getByRole("textbox", { name: "Adresa webu" });
  const line = section.locator("[data-field-outline]");
  await field.click();
  await expect(line).toHaveCSS("stroke", "rgb(255, 255, 255)");
  await page.waitForTimeout(800);
  const [around, inside] = [(await line.locator("path").boundingBox())!, (await field.boundingBox())!];
  expect(Math.abs(around.x + around.width / 2 - inside.x - inside.width / 2)).toBeLessThan(6);
  expect(Math.abs(around.y + around.height / 2 - inside.y - inside.height / 2)).toBeLessThan(6);
  await section.screenshot({ path: test.info().outputPath("address-line.png") });
  await field.press("Enter");
  await expect(line).toHaveCSS("stroke", "rgb(196, 42, 11)");
  await field.blur();
  await expect(line).toHaveCount(0);
});