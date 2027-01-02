import { expect, test, type Page } from "@playwright/test";
import { quiet } from "../support/forms";

const LIME = "rgb(198, 255, 26)";
const INK = "rgb(11, 12, 10)";
const LINE_TOP = 46;
const LINE_BOTTOM = 22;
type Frame = { path: string; shown: boolean; still: boolean };
const isPhone = (page: Page) => (page.viewportSize()?.width ?? 0) < 900;
const sweep = (page: Page) => page.locator("[data-sweep]");
const line = (page: Page) => page.locator("[data-scroll-line]");
const cursor = (page: Page) => page.locator("[data-cursor]");
const footerLink = (page: Page, name: string) => page.getByRole("contentinfo").getByRole("link", { name });
const scrollY = (page: Page) => page.evaluate(() => Math.round(window.scrollY));
const visit = async (page: Page, path: string) => {
  await quiet(page);
  await page.goto(path);
  await expect(line(page)).toBeAttached();
};
// Notes in every frame which page is shown and whether the strokes stand still over it
const record = (page: Page) =>
  page.evaluate(() => {
    const frames: Frame[] = [];
    Object.assign(window, { frames, sameDocument: true });
    const read = () => {
      const stage = document.querySelector<HTMLElement>("[data-sweep]")!;
      const still = [...stage.children].every((stroke) => Math.abs(new DOMMatrix(getComputedStyle(stroke).transform).e) < 1);
      frames.push({ path: location.pathname, shown: !stage.hidden, still });
      requestAnimationFrame(read);
    };
    read();
  });
const frames = (page: Page) => page.evaluate(() => (window as unknown as { frames: Frame[] }).frames);
const sameDocument = (page: Page) => page.evaluate(() => "sameDocument" in window);
const holdPageData = async (page: Page, wait: number) => {
  await page.route((url) => url.searchParams.has("_rsc"), async (route) => {
    await new Promise((resolve) => setTimeout(resolve, wait));
    await route.continue().catch(() => {});
  });
};
const swipe = async (page: Page, from: { x: number; y: number }, distance: number) => {
  const client = await page.context().newCDPSession(page);
  const touch = (type: "touchStart" | "touchMove" | "touchEnd", y: number) =>
    client.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x: from.x, y }] });
  await touch("touchStart", from.y);
  for (let step = 1; step <= 20; step += 1) {
    await touch("touchMove", from.y + (distance * step) / 20);
    await page.waitForTimeout(16);
  }
  await touch("touchEnd", from.y + distance);
  await client.detach();
};
// Counts how many of the sampled points of a screenshot are lime
const restingTip = async (page: Page) => {
  const tip = page.locator("[data-line-tip]");
  let last = "";
  await expect.poll(async () => {
    const now = JSON.stringify(await tip.boundingBox());
    const still = now === last && JSON.parse(now).y >= 0;
    last = now;
    return still;
  }, { intervals: [300] }).toBe(true);
  return (await tip.boundingBox())!;
};
const limeShare = async (page: Page, clip?: { x: number; y: number; width: number; height: number }) => {
  const image = (await page.screenshot({ clip, scale: "css" })).toString("base64");
  return page.evaluate(async (data) => {
    const bitmap = await createImageBitmap(await (await fetch(`data:image/png;base64,${data}`)).blob());
    const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
    const context = canvas.getContext("2d")!;
    context.drawImage(bitmap, 0, 0);
    const pixels = context.getImageData(0, 0, bitmap.width, bitmap.height).data;
    let lime = 0;
    for (let index = 0; index < pixels.length; index += 4) if (pixels[index] > 180 && pixels[index + 1] > 230 && pixels[index + 2] < 90) lime += 1;
    return lime / (pixels.length / 4);
  }, image);
};

test.describe("page transition", () => {
  test.use({ contextOptions: { reducedMotion: "no-preference" } });

  test("AC-022.1 the page changes only under strokes that cover it", async ({ page }) => {
    await visit(page, "/cookies");
    await record(page);
    await footerLink(page, "Obchodní podmínky").click();
    await expect(page).toHaveURL(/obchodni-podminky$/);
    await expect(sweep(page)).toBeHidden();
    const seen = await frames(page);
    const change = seen.findIndex((frame) => frame.path === "/obchodni-podminky");
    expect(seen[change]).toMatchObject({ shown: true, still: true });
    expect(seen[change - 1]).toMatchObject({ shown: true, still: true });
    expect(await sameDocument(page)).toBe(true);
    expect(await scrollY(page)).toBe(0);
  });

  test("AC-022.1 waiting strokes leave no gap", async ({ page }) => {
    test.setTimeout(90_000);
    const sizes = isPhone(page) ? [[390, 844], [844, 390], [320, 568]] : [[1440, 900], [1920, 950], [1024, 1366], [2560, 1080]];
    await holdPageData(page, 3500);
    for (const [width, height] of sizes) {
      await page.setViewportSize({ width, height });
      await visit(page, "/cookies");
      await page.addStyleTag({ content: "[data-cursor], [data-waiting-line] { visibility: hidden }" });
      await footerLink(page, "Obchodní podmínky").click();
      await page.waitForTimeout(1300);
      expect(await limeShare(page), `${width} x ${height}`).toBe(1);
      await page.unrouteAll({ behavior: "ignoreErrors" });
      await holdPageData(page, 3500);
    }
  });

  test("a long wait draws a wild line that leaves with the strokes", async ({ page }) => {
    await holdPageData(page, 3300);
    await visit(page, "/cookies");
    await page.evaluate(() => {
      const stage = document.querySelector<HTMLElement>("[data-sweep]")!;
      const strokes = [...stage.querySelectorAll("[data-stroke]")];
      const path = stage.querySelector("[data-waiting-line] path")!;
      const seen = { covered: 0, started: 0, dashes: new Set<string>() };
      Object.assign(window, { seen });
      const read = (now: number) => {
        const still = !stage.hidden && strokes.every((stroke) => Math.abs(new DOMMatrix(getComputedStyle(stroke).transform).e) < 1);
        if (still) seen.covered ||= now;
        if (path.hasAttribute("d")) {
          seen.started ||= now;
          seen.dashes.add(getComputedStyle(path).strokeDasharray);
        }
        requestAnimationFrame(read);
      };
      requestAnimationFrame(read);
    });
    await footerLink(page, "Obchodní podmínky").click();
    await expect(page.getByRole("heading", { level: 1, name: "Obchodní podmínky" })).toBeVisible();
    await expect(sweep(page)).toBeHidden();
    const { wait, moves } = await page.evaluate(() => {
      const { seen } = window as unknown as { seen: { covered: number; started: number; dashes: Set<string> } };
      return { wait: seen.started - seen.covered, moves: seen.dashes.size };
    });
    expect(wait).toBeGreaterThan(300);
    expect(moves).toBeGreaterThan(10);
    await expect(page.locator("[data-waiting-line] path[d]")).toHaveCount(0);
  });

  test("AC-022.1 a link works even when the animation cannot start", async ({ page }) => {
    await visit(page, "/cookies");
    await page.evaluate(() => {
      Element.prototype.animate = () => {
        throw new Error("no animations");
      };
    });
    await footerLink(page, "Obchodní podmínky").click();
    await expect(page).toHaveURL(/obchodni-podminky$/);
    await expect(sweep(page)).toBeHidden();
  });

  test("the new page starts at the anchor of the link", async ({ page }) => {
    await visit(page, "/cookies");
    await page.evaluate(() => {
      const link = Object.assign(document.createElement("a"), { href: "/#napis-mi", textContent: "test" });
      document.querySelector("main h1")!.append(link);
      link.click();
    });
    await expect(page).toHaveURL(/\/#napis-mi$/);
    await expect(sweep(page)).toBeHidden();
    const top = await page.locator("#napis-mi").evaluate((node) => node.getBoundingClientRect().top);
    expect(Math.abs(top - 80)).toBeLessThan(4);
  });

  test("AC-022.2 strokes leave even when the anchor of the link is broken", async ({ page }) => {
    await visit(page, "/cookies");
    await page.evaluate(() => {
      const link = Object.assign(document.createElement("a"), { textContent: "test" });
      link.setAttribute("href", "/obchodni-podminky#sleva-10%");
      document.querySelector("main h1")!.append(link);
      link.click();
    });
    await expect(page).toHaveURL(/obchodni-podminky#sleva-10%/);
    await expect(sweep(page)).toBeHidden();
  });

  test("AC-022.2 after 4 seconds the browser opens the page itself and the strokes leave", async ({ page }) => {
    test.setTimeout(60_000);
    await visit(page, "/cookies");
    await holdPageData(page, 20_000);
    await page.goto("/cookies");
    await expect(line(page)).toBeAttached();
    await record(page);
    await footerLink(page, "Obchodní podmínky").click();
    await page.waitForTimeout(3000);
    expect(await sameDocument(page)).toBe(true);
    await expect(sweep(page)).toBeVisible();
    await expect(page).toHaveURL(/obchodni-podminky$/, { timeout: 8000 });
    await expect.poll(() => sameDocument(page)).toBe(false);
    await expect(line(page)).toBeAttached();
    await expect(sweep(page)).toBeHidden();
    await page.goBack();
    await expect(page).toHaveURL(/cookies$/);
  });

  test("AC-022.2 strokes leave even when the page cannot be loaded at all", async ({ page }) => {
    test.setTimeout(60_000);
    await visit(page, "/cookies");
    await page.route(/obchodni-podminky/, () => {});
    await page.goto("/cookies");
    await expect(line(page)).toBeAttached();
    await page.evaluate(() => {
      const stage = document.querySelector<HTMLElement>("[data-sweep]")!;
      new MutationObserver(() => console.log(`strokes ${stage.hidden ? "gone" : "shown"} on ${location.pathname}`)).observe(stage, { attributeFilter: ["hidden"] });
    });
    const shown = page.waitForEvent("console", (message) => message.text() === "strokes shown on /cookies");
    const gone = page.waitForEvent("console", { predicate: (message) => message.text() === "strokes gone on /cookies", timeout: 16_000 });
    await footerLink(page, "Obchodní podmínky").click({ noWaitAfter: true });
    await shown;
    const start = Date.now();
    await gone;
    expect(Date.now() - start).toBeGreaterThan(10_000);
  });

  test("AC-022.2 Back during covering cancels the change", async ({ page }) => {
    await visit(page, "/cookies");
    await footerLink(page, "Obchodní podmínky").click();
    await expect(page).toHaveURL(/obchodni-podminky$/);
    await expect(sweep(page)).toBeHidden();
    await footerLink(page, "Zásady ochrany osobních údajů").click();
    await page.waitForTimeout(250);
    await page.evaluate(() => history.back());
    await expect(page).toHaveURL(/cookies$/);
    await expect(sweep(page)).toBeHidden({ timeout: 1500 });
    await page.waitForTimeout(1500);
    await expect(page).toHaveURL(/cookies$/);
    await expect(page.getByRole("heading", { level: 1, name: "Cookies" })).toBeVisible();
  });

  test("AC-022.2 Back while the page is loading stays on the previous page", async ({ page }) => {
    await visit(page, "/projekty");
    await footerLink(page, "Cookies").click();
    await expect(page.getByRole("heading", { level: 1, name: "Cookies" })).toBeVisible();
    await expect(sweep(page)).toBeHidden();
    await page.evaluate(() => {
      const original = window.fetch;
      window.fetch = async (...args) => {
        if (String(args[0] instanceof Request ? args[0].url : args[0]).includes("tohle-neexistuje")) await new Promise((resolve) => setTimeout(resolve, 2500));
        return original(...args);
      };
      const link = Object.assign(document.createElement("a"), { href: "/tohle-neexistuje", textContent: "test" });
      document.querySelector("main h1")!.append(link);
      link.click();
    });
    await page.waitForTimeout(1400);
    await expect(sweep(page)).toBeVisible();
    await page.evaluate(() => history.back());
    await expect(page).toHaveURL(/projekty$/);
    await expect(sweep(page)).toBeHidden({ timeout: 2000 });
    await page.waitForTimeout(3500);
    await expect(page).toHaveURL(/projekty$/);
    await expect(page.getByRole("heading", { level: 1, name: "Projekty" })).toBeVisible();
  });

  test("AC-022.2 Back after the change returns to the same place without strokes", async ({ page }) => {
    for (const path of ["/projekty", "/"]) {
      await visit(page, path);
      await page.mouse.move(300, 300);
      await page.evaluate(() => window.scrollTo({ top: 1500, behavior: "instant" }));
      await page.waitForTimeout(1200);
      const before = await scrollY(page);
      await page.evaluate(() => document.querySelector<HTMLElement>('footer a[href="/cookies"]')!.click());
      await expect(page).toHaveURL(/cookies$/);
      await expect(sweep(page)).toBeHidden();
      await record(page);
      await page.goBack();
      await expect(page).not.toHaveURL(/cookies$/);
      await page.waitForTimeout(2500);
      expect(Math.abs((await scrollY(page)) - before), path).toBeLessThan(3);
      expect((await frames(page)).some((frame) => frame.shown)).toBe(false);
      await page.goForward();
      await expect(page).toHaveURL(/cookies$/);
      expect((await frames(page)).some((frame) => frame.shown)).toBe(false);
    }
  });

  test("AC-022.2 more clicks open one page only", async ({ page }) => {
    await visit(page, "/cookies");
    const entries = await page.evaluate(() => history.length);
    const [first, second] = [footerLink(page, "Obchodní podmínky"), footerLink(page, "Zásady ochrany osobních údajů")];
    await first.dblclick();
    await second.click({ force: true });
    await expect(page).toHaveURL(/obchodni-podminky$/);
    await expect(sweep(page)).toBeHidden();
    await page.waitForTimeout(1000);
    await expect(page).toHaveURL(/obchodni-podminky$/);
    expect(await page.evaluate(() => history.length)).toBe(entries + 1);
  });

  test("AC-009.2 a link works while the strokes are leaving the new page", async ({ page }) => {
    await visit(page, "/cookies");
    await footerLink(page, "Obchodní podmínky").click();
    await page.evaluate(
      () =>
        new Promise<void>((resolve) => {
          const stage = document.querySelector<HTMLElement>("[data-sweep]")!;
          const last = stage.lastElementChild!;
          const check = () => {
            const moved = Math.abs(new DOMMatrix(getComputedStyle(stage.firstElementChild!).transform).e) > 200;
            const still = Math.abs(new DOMMatrix(getComputedStyle(last).transform).e) < 1;
            if (location.pathname !== "/obchodni-podminky" || !moved || !still) return requestAnimationFrame(check);
            [...document.querySelectorAll<HTMLElement>("footer a")].find((link) => link.textContent?.includes("Cookies"))!.click();
            resolve();
          };
          check();
        }),
    );
    await expect(page).toHaveURL(/cookies$/);
    await expect(sweep(page)).toBeHidden();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Cookies");
  });

  test("a click with Ctrl opens a new tab and leaves this page alone", async ({ page, context }) => {
    test.skip(isPhone(page), "needs a keyboard");
    await visit(page, "/cookies");
    await record(page);
    const opened = context.waitForEvent("page");
    await footerLink(page, "Obchodní podmínky").click({ modifiers: ["Control"] });
    await (await opened).close();
    await expect(page).toHaveURL(/cookies$/);
    expect((await frames(page)).some((frame) => frame.shown)).toBe(false);
  });

  test("the focus starts at the content and the title is announced", async ({ page }) => {
    await visit(page, "/cookies");
    await footerLink(page, "Obchodní podmínky").click();
    await expect(page.getByRole("main")).toBeFocused();
    await expect
      .poll(() => page.evaluate(() => document.querySelector("next-route-announcer")?.shadowRoot?.textContent))
      .toContain("Obchodní podmínky");
  });
});

test("AC-009.1 with reduced motion pages change at once and nothing moves", async ({ page }) => {
  await visit(page, "/cookies");
  await record(page);
  await page.mouse.move(300, 300);
  await footerLink(page, "Obchodní podmínky").click();
  await expect(page).toHaveURL(/obchodni-podminky$/, { timeout: 600 });
  await expect(page.getByRole("main")).toBeFocused();
  expect((await frames(page)).some((frame) => frame.shown)).toBe(false);
  expect(await scrollY(page)).toBe(0);
  await expect(cursor(page)).toBeHidden();
  await expect(page.locator("main h1")).not.toHaveCSS("cursor", "none");
  const points = await line(page).locator("path").first().getAttribute("d");
  expect(new Set([...points!.matchAll(/[ML](-?[\d.]+) /g)].map((point) => point[1])).size).toBe(1);
});

test.describe("cursor", () => {
  test.use({ contextOptions: { reducedMotion: "no-preference" } });

  const brackets = (page: Page) =>
    page.locator("[data-cursor-corner]").evaluateAll((nodes) => {
      const boxes = nodes.map((node) => node.getBoundingClientRect());
      return {
        left: Math.min(...boxes.map((box) => box.left)),
        top: Math.min(...boxes.map((box) => box.top)),
        right: Math.max(...boxes.map((box) => box.right)),
        bottom: Math.max(...boxes.map((box) => box.bottom)),
      };
    });

  test("AC-019.1 the brackets hold the whole button and stand out", async ({ page }) => {
    test.skip(isPhone(page), "needs a mouse");
    await visit(page, "/tohle-neexistuje");
    await page.waitForTimeout(2000);
    const cases = [
      { button: page.getByRole("main").getByRole("link", { name: "Na úvodní stránku" }), colour: INK },
      { button: page.getByRole("button", { name: "Otevřít menu" }), colour: INK },
      { button: page.getByRole("contentinfo").getByRole("button", { name: "Nahoru" }), colour: LIME },
      { button: page.getByRole("contentinfo").getByRole("link", { name: "GitHub" }), colour: LIME },
    ];
    for (const { button, colour } of cases) {
      await button.scrollIntoViewIfNeeded();
      await page.waitForTimeout(400);
      await button.hover();
      await expect(cursor(page)).toHaveAttribute("data-cursor", "lock");
      await page.waitForTimeout(700);
      const box = (await button.boundingBox())!;
      const held = await brackets(page);
      expect(held.left).toBeLessThan(box.x);
      expect(held.top).toBeLessThan(box.y);
      expect(held.right).toBeGreaterThan(box.x + box.width);
      expect(held.bottom).toBeGreaterThan(box.y + box.height);
      await expect(page.locator("[data-cursor-corner]").first()).toHaveCSS("border-top-color", colour);
    }
  });

  test("AC-019.2 the pencil is only over text that leads somewhere", async ({ page }) => {
    test.skip(isPhone(page), "needs a mouse");
    await visit(page, "/cookies");
    await page.getByRole("heading", { level: 1 }).hover();
    await expect(cursor(page)).toHaveAttribute("data-cursor", "free");
    await page.locator("main p").nth(1).hover();
    await expect(cursor(page)).toHaveAttribute("data-cursor", "free");
    await footerLink(page, "Obchodní podmínky").hover();
    await expect(cursor(page)).toHaveAttribute("data-cursor", "pen");
    await page.getByRole("contentinfo").getByText("Všechna práva vyhrazena").hover();
    await expect(cursor(page)).toHaveAttribute("data-cursor", "free");
  });

  test("the pencil is black where the brush is lime", async ({ page }) => {
    test.skip(isPhone(page), "needs a mouse");
    await visit(page, "/cookies");
    await footerLink(page, "Obchodní podmínky").hover();
    await expect(cursor(page)).toHaveAttribute("data-dark");
    await expect(cursor(page).locator(":scope > svg path").nth(1)).toHaveCSS("fill", INK);
  });

  test("the cursor stays above the open menu", async ({ page }) => {
    test.skip(isPhone(page), "needs a mouse");
    await visit(page, "/cookies");
    await page.getByRole("button", { name: "Otevřít menu" }).click();
    await page.waitForTimeout(1600);
    const spot = { x: 1000, y: 760 };
    await page.mouse.move(spot.x, spot.y, { steps: 3 });
    await page.waitForTimeout(500);
    expect(await limeShare(page, { x: spot.x - 24, y: spot.y - 24, width: 48, height: 48 })).toBeGreaterThan(0.05);
  });

  test("a pen gets the usual cursor back", async ({ page }) => {
    test.skip(isPhone(page), "needs a mouse");
    await visit(page, "/cookies");
    await page.mouse.move(400, 400);
    await expect(page.locator("html")).toHaveAttribute("data-mouse", "drawn");
    await page.evaluate(() => document.body.dispatchEvent(new PointerEvent("pointermove", { pointerType: "pen", bubbles: true, clientX: 420, clientY: 420 })));
    await expect(page.locator("html")).not.toHaveAttribute("data-mouse");
    await page.mouse.move(440, 440);
    await expect(page.locator("html")).toHaveAttribute("data-mouse", "drawn");
  });

  test("a finger never brings the drawn cursor", async ({ page }) => {
    test.skip(!isPhone(page), "needs a touch screen");
    await visit(page, "/cookies");
    await page.touchscreen.tap(200, 400);
    await expect(cursor(page)).toBeHidden();
  });
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("the usual scrollbar and cursor stay", async ({ page }) => {
    await page.goto("/cookies");
    await expect(page.locator("html")).toHaveCSS("scrollbar-width", "auto");
    await expect(page.locator("h1")).toHaveCSS("cursor", "auto");
    await expect(line(page)).toHaveCount(0);
  });
});

for (const motion of ["reduce", "no-preference"] as const) {
  test.describe(`scroll line, motion ${motion}`, () => {
    test.use({ contextOptions: { reducedMotion: motion } });

    // Distance between the tip of the pencil and the place that belongs to the scroll position
    const error = (page: Page) =>
      page.evaluate(([top, bottom]) => {
        const tip = new DOMMatrix(getComputedStyle(document.querySelector("[data-line-tip]")!).transform).f;
        const progress = window.scrollY / (document.documentElement.scrollHeight - innerHeight);
        return Math.abs(tip - (top + (innerHeight - bottom - top) * progress));
      }, [LINE_TOP, LINE_BOTTOM]);

    test("AC-029.1 the line follows the wheel, the keyboard and the finger", async ({ page }) => {
      await visit(page, "/obchodni-podminky");
      await expect(page.locator("html")).toHaveCSS("scrollbar-width", "none");
      if (isPhone(page)) {
        await expect(line(page)).toHaveCSS("opacity", "0");
        await swipe(page, { x: 200, y: 700 }, -500);
        expect(await scrollY(page)).toBeGreaterThan(300);
        await expect(line(page)).toHaveCSS("opacity", "1");
        await expect.poll(() => error(page)).toBeLessThan(1);
        await expect(line(page)).toHaveCSS("opacity", "0", { timeout: 4000 });
        return;
      }
      await page.mouse.move(400, 500);
      await page.mouse.wheel(0, 700);
      await expect.poll(() => scrollY(page)).toBeGreaterThan(600);
      await expect.poll(() => error(page)).toBeLessThan(1);
      await page.waitForTimeout(1000);
      await page.keyboard.press("End");
      await expect.poll(() => page.evaluate(() => Math.round(document.documentElement.scrollHeight - innerHeight - window.scrollY))).toBeLessThan(2);
      await expect.poll(() => error(page)).toBeLessThan(1);
    });

    test("AC-029.1 dragging the line moves the page", async ({ page }) => {
      await visit(page, isPhone(page) ? "/obchodni-podminky" : "/");
      if (isPhone(page)) {
        await swipe(page, { x: 200, y: 700 }, -500);
        const tip = (await page.locator("[data-line-tip]").boundingBox())!;
        const before = await scrollY(page);
        await swipe(page, { x: tip.x + 10, y: tip.y + tip.height / 2 }, 200);
        await expect.poll(() => scrollY(page)).toBeGreaterThan(before + 500);
        await expect.poll(() => error(page)).toBeLessThan(1);
        return;
      }
      const box = await restingTip(page);
      const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
      await page.mouse.move(x, y);
      await page.mouse.down();
      await page.mouse.move(x, y + 400, { steps: 8 });
      await expect(page.locator("[data-line-label]")).toHaveCSS("opacity", "1");
      await expect(page.locator("[data-line-label]")).not.toBeEmpty();
      const share = 400 / (900 - LINE_TOP - LINE_BOTTOM);
      const expected = await page.evaluate((part) => (document.documentElement.scrollHeight - window.innerHeight) * Number(part), share);
      await expect.poll(async () => Math.abs((await scrollY(page)) - expected)).toBeLessThan(40);
      await page.mouse.up();
      await expect.poll(() => error(page)).toBeLessThan(1);
    });

    test("the section name never slides under the header", async ({ page }) => {
      test.skip(isPhone(page), "needs a mouse");
      await visit(page, "/");
      const label = page.locator("[data-line-label]");
      const box = await restingTip(page);
      const button = (await page.getByRole("button", { name: "Otevřít menu" }).boundingBox())!;
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await page.mouse.down();
      for (const y of [4, 40, 90, 120]) {
        await page.mouse.move(box.x + box.width / 2, y);
        await expect(label).toHaveCSS("opacity", "1");
        expect((await label.boundingBox())!.y).toBeGreaterThanOrEqual(button.y + button.height);
      }
    });

    test("only the pencil answers the mouse, not the empty edge", async ({ page }) => {
      test.skip(isPhone(page), "needs a mouse");
      await visit(page, "/");
      const label = page.locator("[data-line-label]");
      const box = await restingTip(page);
      const x = box.x + box.width / 2;
      await page.mouse.move(x, box.y + box.height / 2);
      await expect(label).toHaveCSS("opacity", "1");
      for (const y of [150, 450, 800]) {
        await page.mouse.move(x, y);
        await expect(label).toHaveCSS("opacity", "0");
        expect(await page.evaluate(([left, top]) => !document.elementFromPoint(left, top)?.closest("[data-scroll-line]"), [x, y])).toBe(true);
      }
      await page.mouse.click(x, 800);
      await page.waitForTimeout(600);
      expect(await scrollY(page)).toBe(0);
    });

    test("only the main button moves the page by the line", async ({ page }) => {
      test.skip(isPhone(page), "needs a mouse");
      await visit(page, "/obchodni-podminky");
      const box = await restingTip(page);
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await page.mouse.down({ button: "right" });
      await page.mouse.move(box.x + box.width / 2, 500, { steps: 5 });
      await page.waitForTimeout(600);
      expect(await scrollY(page)).toBe(0);
      await expect(line(page)).not.toHaveAttribute("data-dragged");
    });

    test("a line that is not seen does not read the page", async ({ page }) => {
      test.skip(!isPhone(page), "the line is always seen with a mouse");
      await visit(page, "/obchodni-podminky");
      await page.waitForTimeout(600);
      const reads = await page.evaluate(async () => {
        const read = document.elementsFromPoint.bind(document);
        let count = 0;
        document.elementsFromPoint = (x, y) => {
          count += 1;
          return read(x, y);
        };
        await new Promise((resolve) => setTimeout(resolve, 1300));
        return count;
      });
      expect(reads).toBe(0);
    });

    test("D-027 the line is lime and turns black over lime", async ({ page }) => {
      const colours = () => line(page).locator("linearGradient").last().locator("stop").evaluateAll((stops) => [...new Set(stops.map((stop) => stop.getAttribute("stop-color")))]);
      await visit(page, "/tohle-neexistuje");
      await page.waitForTimeout(1500);
      expect(await colours()).toEqual(["#0b0c0a"]);
      await visit(page, "/cookies");
      expect(await colours()).toEqual(["#c6ff1a"]);
    });
  });
}