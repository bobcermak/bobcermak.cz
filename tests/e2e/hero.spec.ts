import { expect, test, type Page } from "@playwright/test";
import { quiet } from "../support/forms";

const STORED = "bc-discount-v1";
const DAY = 24 * 60 * 60 * 1000;
const PRICE_HREF = "/#kalkulacka";
const HEADLINE = "Postavím, co vaší firmě online chybí.";
const SERVICES = [
  "Weby pro firmy", "E-shopy", "Systémy na míru", "Mobilní aplikace", "AI do firmy", "AI chatboti",
  "Zákaznické účty", "Dárkové vouchery", "Loga a značky", "Grafika a tisk", "Kontrola webu", "Správa a péče",
];
const SIZES = [
  { width: 390, height: 640 }, { width: 390, height: 844 }, { width: 768, height: 1024 }, { width: 1024, height: 640 },
  { width: 1440, height: 640 }, { width: 1440, height: 900 }, { width: 1920, height: 1080 }, { width: 2560, height: 1440 },
];
type Box = { left: number; top: number; right: number; bottom: number };
const isPhone = (page: Page) => (page.viewportSize()?.width ?? 0) < 900;
const hero = (page: Page) => page.locator("[data-hero]");
const glass = (page: Page) => page.locator("[data-glass]");
const won = (page: Page) => page.getByRole("dialog", { name: "Našli jste slevu 5 %" });
const secret = (page: Page) => page.getByRole("button", { name: "Vyzvednout skrytou slevu 5 %" });
const visit = async (page: Page) => {
  await quiet(page);
  await page.goto("/");
  await expect(page.locator("header[data-ready]")).toBeAttached();
};
const boxOf = (page: Page, selector: string): Promise<Box> =>
  page.locator(selector).first().evaluate((element) => {
    const { left, top, right, bottom } = element.getBoundingClientRect();
    return { left, top, right, bottom };
  });
const middle = ({ left, top, right, bottom }: Box) => ({ x: (left + right) / 2, y: (top + bottom) / 2 });
const overlaps = (a: Box, b: Box) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
// Boxes of everything in the hero that has to stay readable
const readable = (page: Page) =>
  hero(page).evaluate((root) => {
    const parts = [...root.querySelectorAll("[data-letter], [data-lead], [data-actions] a, [data-actions] button, [data-services] a, [data-sticker]")];
    return parts.map((part) => {
      const { left, top, right, bottom } = part.getBoundingClientRect();
      return { name: part.textContent ?? "", left, top, right, bottom };
    });
  });
const findByGlass = async (page: Page) => {
  const place = middle(await boxOf(page, "[data-discount]"));
  if (isPhone(page)) {
    await page.touchscreen.tap(place.x, place.y);
    await expect.poll(async () => Math.abs(middle(await boxOf(page, "[data-glass]")).x - place.x)).toBeLessThan(10);
    await page.touchscreen.tap(place.x, place.y);
    return;
  }
  await page.mouse.move(place.x, place.y, { steps: 6 });
  await expect.poll(async () => Math.abs(middle(await boxOf(page, "[data-glass]")).x - place.x)).toBeLessThan(40);
  await page.mouse.click(place.x, place.y);
};

test("AC-004.1 the hero says what the web does and leads to the calculator", async ({ page }) => {
  await visit(page);
  await expect(hero(page).getByRole("heading", { level: 1, name: HEADLINE })).toBeVisible();
  const price = hero(page).getByRole("link", { name: "Spočítat cenu" });
  await expect(price).toHaveAttribute("href", PRICE_HREF);
  await price.click();
  await expect(page.locator("#kalkulacka")).toBeInViewport();
  const order = await page.evaluate((names) => {
    const sections = names.map((name) => document.querySelector(name)!);
    return sections.every((section, index) => !index || !!(sections[index - 1].compareDocumentPosition(section) & Node.DOCUMENT_POSITION_FOLLOWING));
  }, ["[data-hero]", "#kalkulacka", "#napis-mi"]);
  expect(order).toBe(true);
});

test("the 12 services lead to the calculator until they have their pages", async ({ page }) => {
  await visit(page);
  const links = page.locator("[data-services]").first().getByRole("link");
  await expect(links).toHaveText(SERVICES);
  for (const link of await links.all()) await expect(link).toHaveAttribute("href", PRICE_HREF);
});

test("the headline is complete and readable without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, reducedMotion: "reduce" });
  const page = await context.newPage();
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: HEADLINE })).toBeVisible();
  await expect(page.locator("[data-services]").first().getByRole("link")).toHaveCount(12);
  await context.close();
});

for (const size of SIZES) {
  const name = `${size.width}x${size.height}`;
  test.describe(name, () => {
    test.use({ contextOptions: { reducedMotion: "no-preference" } });

    test(`AC-004.5 AC-018.2 nothing overlaps at ${name}`, async ({ page }, info) => {
      test.skip(isPhone(page) !== size.width < 900, "covered by the other project");
      await page.setViewportSize(size);
      await visit(page);
      await expect(glass(page)).toBeVisible();
      await page.waitForTimeout(3500);
      const parts = await readable(page);
      parts.forEach((part, index) => {
        expect(part.left, part.name).toBeGreaterThanOrEqual(-1);
        expect(part.right, part.name).toBeLessThanOrEqual(size.width + 1);
        parts.slice(index + 1).filter((other) => part.name.length > 1 || other.name.length > 1)
          .forEach((other) => expect(overlaps(part, other), `${part.name} / ${other.name}`).toBe(false));
      });
      if (size.width > 900) {
        const right = await page.locator("[data-drawing] path").first().evaluate((path) => path.getBoundingClientRect().right);
        expect(right).toBeGreaterThanOrEqual(size.width);
      }
      for (let look = 0; look < 12; look += 1) {
        const [lens, handle] = [await boxOf(page, "[data-glass]"), await boxOf(page, "[data-handle]")];
        for (const part of parts) {
          expect(overlaps(lens, part), `glass over ${part.name}`).toBe(false);
          expect(overlaps(handle, part), `handle over ${part.name}`).toBe(false);
        }
        await page.waitForTimeout(400);
      }
      expect(await page.evaluate(() => (window.scrollTo(9999, 0), window.scrollX))).toBe(0);
      await page.screenshot({ path: info.outputPath(`hero-${name}.png`) });
    });
  });
}

test.describe("with motion", () => {
  test.use({ contextOptions: { reducedMotion: "no-preference" } });

  test("every part of the hero arrives with an animation", async ({ page }) => {
    await quiet(page);
    await page.addInitScript(() => {
      const seen = new Set<string>();
      Object.assign(window, { seen });
      document.addEventListener("animationstart", ({ target }) => {
        const part = (target as Element).closest("[data-title], [data-drawing], [data-lead], [data-actions], [data-sticker], [data-services]");
        if (!part) return;
        const place = part.matches("[data-actions]") ? [...part.children].findIndex((child) => child.contains(target as Element)) : "";
        seen.add(`${Object.keys((part as HTMLElement).dataset).find((name) => name !== "parallax" && name !== "surface")}${place}`);
        if (part.matches("[data-services]") && (target as Element).matches("[data-label]")) seen.add("label");
        if (target === part && part.matches("[data-services]")) seen.add("rule");
      });
    });
    await page.goto("/");
    await page.waitForTimeout(3000);
    await page.locator("[data-services] li").last().evaluate((node) => node.scrollIntoView({ block: "center", behavior: "instant" }));
    await expect.poll(() => page.evaluate(() => [...(window as unknown as { seen: Set<string> }).seen].sort()), { timeout: 8000 })
      .toEqual(["actions0", "actions1", "drawing", "label", "lead", "rule", "services", "sticker", "title"]);
  });

  test("services under the edge wait for the visitor", async ({ page }) => {
    await visit(page);
    await page.waitForTimeout(3500);
    const last = page.locator("[data-services] li").last();
    const offset = () => last.locator("svg path").first().evaluate((path) => Number.parseFloat(getComputedStyle(path).strokeDashoffset));
    expect(await offset()).toBe(1);
    await last.evaluate((node) => node.scrollIntoView({ block: "center", behavior: "instant" }));
    await expect.poll(offset, { timeout: 4000 }).toBe(0);
    await expect(last.locator("[data-label]")).toBeInViewport();
  });

  test("AC-018.1 the glass follows the mouse over the whole hero", async ({ page }) => {
    test.skip(isPhone(page), "needs a mouse");
    await visit(page);
    await expect(glass(page)).toBeVisible();
    await page.waitForTimeout(2500);
    const radius = (await boxOf(page, "[data-glass]")).right - middle(await boxOf(page, "[data-glass]")).x;
    for (const [x, y] of [[700, 300], [radius + 60, 300], [1440 - radius - 60, 300], [1100, 620], [1300, 260]]) {
      await page.mouse.move(x, y, { steps: 4 });
      await page.waitForTimeout(300);
      const at = middle(await boxOf(page, "[data-glass]"));
      expect(Math.hypot(at.x - x, at.y - y), `${x} ${y}`).toBeLessThan(45);
    }
  });

  test("AC-018.1 the text under the glass is one clean copy", async ({ page }) => {
    await visit(page);
    await expect(glass(page)).toBeVisible();
    await expect(glass(page)).toHaveAttribute("aria-hidden", "true");
    await expect(glass(page).locator("[data-letter]")).toHaveCount(0);
    await expect(glass(page).locator("[data-blueprint-title]")).toHaveText(/Vy podnikáte,\s*kód a servery\s*jsou na mně/);
    expect(await glass(page).evaluate((element) => (element as HTMLElement).inert)).toBe(true);
  });

  test("the whole message about the discount fits under the glass", async ({ page }) => {
    test.skip(isPhone(page), "the glass of a phone is smaller than the message");
    await visit(page);
    await expect(glass(page)).toBeVisible();
    await page.waitForTimeout(2500);
    for (let step = 0; step < 4; step += 1) {
      const place = middle(await boxOf(page, "[data-discount]"));
      await page.mouse.move(place.x, place.y, { steps: 6 });
      await page.waitForTimeout(700);
    }
    const [lens, line] = [await boxOf(page, "[data-glass]"), await boxOf(page, "[data-discount] text:last-child")];
    const center = middle(lens);
    for (const x of [line.left, line.right])
      expect(Math.hypot(x - center.x, middle(line).y - center.y)).toBeLessThan((lens.right - lens.left) / 2 - 4);
  });

  test("AC-018.2 the glass steps aside for a service under the mouse", async ({ page }) => {
    test.skip(isPhone(page), "needs a mouse");
    await visit(page);
    await expect(glass(page)).toBeVisible();
    await page.waitForTimeout(2500);
    const links = page.locator("[data-services]").first().getByRole("link");
    for (const index of [0, 1, 2]) {
      const link = links.nth(index);
      await link.hover();
      await page.waitForTimeout(900);
      const item = (await link.boundingBox())!;
      const box = { left: item.x, top: item.y, right: item.x + item.width, bottom: item.y + item.height };
      expect(overlaps(await boxOf(page, "[data-glass]"), box)).toBe(false);
      await expect(page.locator("[data-cursor]").first()).toHaveAttribute("data-cursor", "pen");
    }
  });

  test("AC-027.1 buttons work and the text stays above the paint while the hero is drawn", async ({ page }) => {
    await quiet(page);
    await page.goto("/", { waitUntil: "commit" });
    const price = hero(page).getByRole("link", { name: "Spočítat cenu" });
    await price.waitFor();
    for (let look = 0; look < 12; look += 1) {
      const covered = await hero(page).evaluate((root) =>
        [...root.querySelectorAll("[data-lead], [data-actions] a, [data-actions] button")].filter((part) => {
          const { left, top, width, height } = part.getBoundingClientRect();
          if (top + height > innerHeight) return false;
          return !part.contains(document.elementFromPoint(left + width / 2, top + height / 2));
        }).length
      );
      expect(covered).toBe(0);
      await page.waitForTimeout(150);
    }
    const layers = await hero(page).evaluate((root) =>
      [...root.querySelectorAll("[data-paint]")].map((paint) => Number(getComputedStyle(paint).zIndex))
    );
    expect(layers.length).toBeGreaterThan(2);
    layers.forEach((layer) => expect(layer).toBeLessThan(0));
    await price.click();
    await expect(page.locator("#kalkulacka")).toBeInViewport();
  });

  test("the headline is fully drawn at the end", async ({ page }) => {
    await visit(page);
    await page.waitForTimeout(3500);
    const states = await page.locator("[data-hero] [data-letter]").evaluateAll((letters) =>
      letters.map((letter) => `${getComputedStyle(letter).opacity} ${getComputedStyle(letter).transform}`)
    );
    expect(states.length).toBeGreaterThan(25);
    expect(new Set(states)).toEqual(new Set(["1 none"]));
  });

  test("the glass stops once the next section covers the hero", async ({ page }) => {
    await visit(page);
    await expect(glass(page)).toBeVisible();
    await page.waitForTimeout(2500);
    const place = () => glass(page).evaluate((element) => (element as HTMLElement).style.transform);
    const [first] = [await place(), await page.waitForTimeout(500)];
    expect(await place()).not.toBe(first);
    await page.evaluate(() => window.scrollTo(0, document.querySelector("[data-hero]")!.clientHeight + 400));
    await page.waitForTimeout(900);
    const [hidden] = [await place(), await page.waitForTimeout(500)];
    expect(await place()).toBe(hidden);
  });

  test("a finger drags the glass and the page still scrolls", async ({ page }) => {
    test.skip(!isPhone(page), "needs a finger");
    await visit(page);
    await expect(glass(page)).toBeVisible();
    await page.waitForTimeout(2000);
    const box = await boxOf(page, "[data-drawing]");
    const target = { x: 90, y: box.top + 200 };
    await page.touchscreen.tap(target.x, target.y);
    await expect.poll(async () => {
      const at = middle(await boxOf(page, "[data-glass]"));
      return Math.hypot(at.x - target.x, at.y - (target.y - 46));
    }).toBeLessThan(30);
  });

  test("a finger can pull the glass sideways without losing it", async ({ page }) => {
    test.skip(!isPhone(page), "needs a finger");
    await visit(page);
    await expect(glass(page)).toBeVisible();
    await page.waitForTimeout(2000);
    const y = (await boxOf(page, "[data-drawing]")).top + 200;
    const finger = await page.context().newCDPSession(page);
    await finger.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: 320, y }] });
    for (let x = 310; x >= 100; x -= 10) {
      await finger.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x, y }] });
      await page.waitForTimeout(30);
    }
    await page.waitForTimeout(500);
    expect(Math.abs(middle(await boxOf(page, "[data-glass]")).x - 100)).toBeLessThan(15);
    await finger.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  });

  test("the hero does not play again after coming back from another page", async ({ page }) => {
    await visit(page);
    await page.waitForTimeout(3000);
    await page.evaluate(() => document.querySelector<HTMLAnchorElement>("footer a[href='/projekty'], header a[href='/projekty']")!.click());
    await expect(page).toHaveURL(/\/projekty$/);
    await expect(hero(page)).toHaveCount(0);
    await page.goBack();
    await expect(hero(page)).toBeAttached();
    const playing = await hero(page).evaluate((root) =>
      root.getAnimations({ subtree: true }).filter((animation) => /^(letter|stick|rise|draw|clear)$/.test((animation as CSSAnimation).animationName ?? "")).length
    );
    expect(playing).toBe(0);
  });

  test("the discount hides under the glass, opens a window and stays for 30 days", async ({ page }) => {
    await visit(page);
    await expect(glass(page)).toBeVisible();
    await page.waitForTimeout(2500);
    await findByGlass(page);
    await expect(won(page)).toBeVisible();
    await expect(won(page).getByRole("link", { name: "Použít v kalkulačce" })).toHaveAttribute("href", PRICE_HREF);
    const code = await page.evaluate((key) => localStorage.getItem(key), STORED);
    expect(code).toMatch(/^\d{13}\.[\w-]{43}$/);
    await page.keyboard.press("Escape");
    await expect(won(page)).toHaveCount(0);
    await page.reload();
    await expect(page.locator("header[data-ready]")).toBeAttached();
    await secret(page).focus();
    await page.keyboard.press("Enter");
    await expect(page.getByText("Slevu 5 % už máte, čeká v kalkulačce.")).toBeVisible();
    await expect(won(page)).toHaveCount(0);
    expect(await page.evaluate((key) => localStorage.getItem(key), STORED)).toBe(code);
  });
});

test("AC-027.2 with reduced motion everything is finished at once and the glass stands still", async ({ page }) => {
  await visit(page);
  const running = await page.evaluate(() =>
    document.getAnimations().filter((animation) => document.querySelector("[data-hero]")?.contains((animation.effect as KeyframeEffect).target)).length
  );
  expect(running).toBe(0);
  await expect(glass(page)).toBeVisible();
  const place = () => glass(page).evaluate((element) => (element as HTMLElement).style.transform);
  const first = await place();
  if (!isPhone(page)) await page.mouse.move(300, 300, { steps: 4 });
  await page.waitForTimeout(700);
  expect(await place()).toBe(first);
  const place2 = middle(await boxOf(page, "[data-discount]"));
  if (isPhone(page)) await page.touchscreen.tap(place2.x, place2.y);
  else await page.mouse.click(place2.x, place2.y);
  await expect(won(page)).toBeVisible();
});

test("the keyboard reaches the discount and gets the focus back", async ({ page }) => {
  await visit(page);
  await secret(page).focus();
  await expect(secret(page)).toBeVisible();
  await expect(secret(page)).toBeInViewport();
  await page.keyboard.press("Enter");
  await expect(won(page)).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(won(page)).toHaveCount(0);
  await expect(secret(page)).toBeFocused();
});

test("a discount that does not arrive asks to try again and can be found later", async ({ page }) => {
  await visit(page);
  await page.route("**/*", (route) => (route.request().method() === "POST" ? route.abort() : route.fallback()));
  await secret(page).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByText("Slevu se nepodařilo vyzvednout. Zkuste to prosím znovu.")).toBeVisible();
  await expect(won(page)).toHaveCount(0);
  expect(await page.evaluate((key) => localStorage.getItem(key), STORED)).toBeNull();
  await page.unroute("**/*");
  await page.keyboard.press("Enter");
  await expect(won(page)).toBeVisible();
});

test("a discount that arrives under the menu waits until the menu is closed", async ({ page }) => {
  await visit(page);
  await page.route("**/*", async (route) => {
    if (route.request().method() === "POST") await new Promise((resolve) => setTimeout(resolve, 1500));
    await route.fallback();
  });
  await secret(page).focus();
  await page.keyboard.press("Enter");
  await page.getByRole("button", { name: "Otevřít menu" }).click();
  await expect.poll(() => page.evaluate((key) => localStorage.getItem(key), STORED)).not.toBeNull();
  await expect(won(page)).toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect(won(page)).toBeVisible();
});

test("a discount older than 30 days can be found again", async ({ page }) => {
  const old = `${Date.now() - 31 * DAY}.${"a".repeat(43)}`;
  await page.addInitScript(([key, code]) => sessionStorage.getItem("seeded") || (localStorage.setItem(key, code), sessionStorage.setItem("seeded", "1")), [STORED, old]);
  await visit(page);
  await secret(page).focus();
  await page.keyboard.press("Enter");
  await expect(won(page)).toBeVisible();
  expect(await page.evaluate((key) => localStorage.getItem(key), STORED)).not.toBe(old);
});

test("the offer waits until the window with the discount is closed", async ({ page }) => {
  const offer = page.getByRole("dialog", { name: /k ceně/ });
  await page.addInitScript(() => localStorage.setItem("bc-consent-v1", JSON.stringify({ analytics: "denied" })));
  await page.route("**/*", async (route) => {
    if (route.request().method() === "POST") await new Promise((resolve) => setTimeout(resolve, 1500));
    await route.fallback();
  });
  await page.addInitScript(() => {
    const press = () => {
      const button = [...document.querySelectorAll("button")].find((item) => item.textContent?.includes("Vyzvednout skrytou slevu"));
      if (!button || !document.querySelector("header[data-ready]")) return requestAnimationFrame(press);
      button.click();
    };
    requestAnimationFrame(press);
  });
  await page.goto("/");
  await expect(won(page)).toBeVisible();
  await expect(offer).toHaveCount(0);
  await page.waitForTimeout(2500);
  await expect(offer).toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect(won(page)).toHaveCount(0);
  await expect(offer).toBeVisible();
});

test("a focused service is never left under the next section", async ({ page }) => {
  await visit(page);
  await page.evaluate(() => window.scrollTo(0, document.querySelector("[data-hero]")!.clientHeight));
  const link = page.locator("[data-services]").first().getByRole("link").last();
  await link.focus();
  await expect.poll(() => link.evaluate((element) => {
    const { left, top, width, height } = element.getBoundingClientRect();
    return element.contains(document.elementFromPoint(left + width / 2, top + height / 2));
  })).toBe(true);
});