import { expect, test, type Locator, type Page } from "@playwright/test";
import { quiet } from "../support/forms";

const HOME_PRICE = "/#kalkulacka";
const UNFINISHED = ["/cenik", "/lupa", "/vouchery"];
const menuButton = (page: Page) => page.getByRole("button", { name: "Otevřít menu" });
const menu = (page: Page) => page.getByRole("dialog", { name: "Menu" });
const closeButton = (page: Page) => menu(page).getByRole("button", { name: "Zavřít menu" });
const footer = (page: Page) => page.getByRole("contentinfo");
const scrollY = (page: Page) => page.evaluate(() => Math.round(window.scrollY));
const isPhone = (page: Page) => (page.viewportSize()?.width ?? 0) < 900;
const visit = async (page: Page, path: string) => {
  await quiet(page);
  await page.addInitScript(() => addEventListener("DOMContentLoaded", () => {
    const style = document.createElement("style");
    style.textContent = 'aside[aria-label="Nabídka slevy"] { display: none !important }';
    document.head.append(style);
  }));
  await page.goto(path);
  await expect(page.locator("header[data-ready]")).toBeAttached();
};
const focusIsInMenu = (page: Page) =>
  page.evaluate(() => !!document.querySelector("dialog")?.contains(document.activeElement));

for (const motion of ["reduce", "no-preference"] as const) {
  test.describe(`motion ${motion}`, () => {
    test.use({ contextOptions: { reducedMotion: motion } });

    test("AC-004.3 the footer has only the agreed items and goes back to the top", async ({ page }) => {
      await visit(page, "/");
      await expect(footer(page).getByRole("link")).toHaveText([
        "LinkedIn",
        "GitHub",
        "30107601",
        "Zásady ochrany osobních údajů",
        "Cookies",
        "Obchodní podmínky",
        /^tenhle web je open source/,
        "powered by #BobČermák",
      ]);
      await expect(footer(page).getByRole("button")).toHaveText(["Nahoru"]);
      await expect(footer(page)).toContainText("Všechna práva vyhrazena");
      await expect(footer(page)).not.toContainText(/Janův Důl|rejstřík|DPH|DOPLNIT/);
      await footer(page).getByRole("button", { name: "Nahoru" }).click();
      await expect.poll(() => scrollY(page)).toBe(0);
    });

    test("AC-017.2 the menu keeps the focus and holds the page still", async ({ page }) => {
      await visit(page, "/");
      await menuButton(page).click();
      await expect(closeButton(page)).toBeFocused();
      const stops = (await menu(page).locator("a, button").count()) + 2;
      for (let step = 0; step < stops; step += 1) {
        await page.keyboard.press("Tab");
        expect(await focusIsInMenu(page)).toBe(true);
      }
      await closeButton(page).focus();
      await page.keyboard.press("Shift+Tab");
      expect(await focusIsInMenu(page)).toBe(true);
      await page.mouse.move(200, 400);
      await page.mouse.wheel(0, 900);
      await page.keyboard.press("PageDown");
      await page.waitForTimeout(700);
      expect(await scrollY(page)).toBe(0);
      await page.keyboard.press("Escape");
      await expect(menu(page)).toBeHidden();
      await expect(menuButton(page)).toBeFocused();
      await page.mouse.wheel(0, 900);
      await expect.poll(() => scrollY(page)).toBeGreaterThan(300);
    });

    test("a menu link closes the menu and opens its page", async ({ page }) => {
      await visit(page, "/");
      await menuButton(page).click();
      await menu(page).getByRole("link", { name: "Projekty" }).click();
      await expect(page).toHaveURL(/\/projekty$/);
      await expect(menu(page)).toBeHidden();
      await expect.poll(() => scrollY(page)).toBe(0);
    });

    test("the browser Back button closes the menu and frees the page", async ({ page }) => {
      await visit(page, "/");
      await menuButton(page).click();
      await menu(page).getByRole("link", { name: "Projekty" }).click();
      await expect(page).toHaveURL(/\/projekty$/);
      await expect(menu(page)).toBeHidden();
      await menuButton(page).click();
      await expect(menu(page)).toBeVisible();
      await page.goBack();
      await expect(page).not.toHaveURL(/projekty/);
      await expect(menu(page)).toBeHidden();
      await expect.poll(() => page.evaluate(() => document.documentElement.style.overflow)).toBe("");
    });

    test("AC-017.1 the price button opens the quick calculator and leads to the home page", async ({ page }) => {
      for (const path of ["/", "/projekty"]) {
        await visit(page, path);
        await menuButton(page).click();
        await menu(page).getByRole("button", { name: "Spočítat cenu" }).click();
        const panel = page.getByRole("dialog", { name: "Rychlá kalkulačka" });
        await expect(panel).toBeVisible();
        await expect(menu(page)).toBeHidden();
        await page.keyboard.press("Escape");
        await expect(panel).toBeHidden();
        await expect(menuButton(page)).toBeFocused();
        await menuButton(page).click();
        await menu(page).getByRole("button", { name: "Spočítat cenu" }).click();
        const next = panel.getByRole("link", { name: "Pokračovat v kalkulačce" });
        await expect(next).toHaveAttribute("href", HOME_PRICE);
        await next.click();
        await expect(page).toHaveURL(/\/#kalkulacka$/);
        await expect(panel).toBeHidden();
        await expect(page.getByRole("region", { name: "Kalkulačka ceny" })).toBeInViewport({ ratio: 0.3 });
        await expect.poll(() => page.evaluate(() => document.documentElement.style.overflow)).toBe("");
      }
    });
  });
}

test.describe("menu while it moves", () => {
  test.use({ contextOptions: { reducedMotion: "no-preference" } });

  test("AC-017.3 a link works before the opening animation ends", async ({ page }) => {
    await visit(page, "/");
    await menuButton(page).click();
    const box = await menu(page).getByRole("link", { name: "Projekty" }).boundingBox();
    await page.mouse.click(box!.x + box!.width / 2, box!.y + box!.height / 2);
    await expect(page).toHaveURL(/\/projekty$/);
  });

  test("AC-017.3 the menu closes before the opening animation ends", async ({ page }) => {
    await visit(page, "/");
    await menuButton(page).click();
    await closeButton(page).click();
    await expect(menuButton(page)).toBeFocused();
    await expect(menu(page)).toBeHidden();
    await menuButton(page).click();
    await expect(closeButton(page)).toBeFocused();
    await expect(menu(page).getByRole("link", { name: "Projekty" })).toBeVisible();
  });

  test("AC-017.2 a click outside the panel closes the menu", async ({ page }) => {
    await visit(page, "/");
    await menuButton(page).click();
    await page.mouse.click(5, page.viewportSize()!.height - 5);
    await expect(page).toHaveURL(/\/$/);
    await expect(menu(page)).toBeHidden();
    await expect(menuButton(page)).toBeFocused();
  });

  test("one Lenis lives through a page change", async ({ page }) => {
    await visit(page, "/");
    await expect(page.locator("html")).toHaveClass(/(^| )lenis( |$)/);
    await page.locator("header[data-ready]").evaluate((header) => header.setAttribute("data-kept", ""));
    await menuButton(page).click();
    await menu(page).getByRole("link", { name: "Projekty" }).click();
    await expect(page).toHaveURL(/\/projekty$/);
    await expect(page.locator("header[data-kept]")).toBeAttached();
    await expect(page.locator("html")).toHaveClass(/(^| )lenis( |$)/);
  });
});

test("AC-017.4 the menu appears without movement and Lenis does not start", async ({ page }) => {
  await visit(page, "/");
  await expect(page.locator("html")).not.toHaveClass(/lenis/);
  await page.evaluate(() => {
    document.querySelector<HTMLElement>('button[aria-label="Otevřít menu"]')!.click();
    return new Promise((resolve) => requestAnimationFrame(resolve));
  });
  const layers = await menu(page).evaluate((dialog) => [...dialog.children].map((layer) => getComputedStyle(layer).clipPath));
  expect(new Set(layers)).toEqual(new Set(["none"]));
  const running = () => menu(page).evaluate((dialog) => dialog.getAnimations({ subtree: true }).length);
  expect(await running()).toBe(0);
  await page.keyboard.press("Escape");
  await expect(menu(page)).toBeHidden({ timeout: 100 });
});

test("menu, header and footer never lead nowhere", async ({ page, request }) => {
  await visit(page, "/");
  const hrefs = await page.evaluate(() =>
    [...document.querySelectorAll("header a, dialog a, footer a")].map((link) => link.getAttribute("href") ?? "")
  );
  const inside = [...new Set(hrefs.filter((href) => href.startsWith("/")))];
  expect(inside.length).toBeGreaterThan(5);
  expect(hrefs.filter((href) => UNFINISHED.includes(href) || !href || href.includes("DOPLNIT"))).toEqual([]);
  for (const href of inside) {
    const [path, anchor] = href.split("#");
    expect((await request.get(path || "/")).status(), href).toBe(200);
    if (anchor) await expect(page.locator(`[id="${anchor}"]`), href).toHaveCount(1);
  }
});

test("D-043 the header links hide while scrolling down and return on the way up", async ({ page }) => {
  await visit(page, "/");
  const links = page.getByRole("navigation", { name: "Hlavní menu" });
  const price = page.locator("header").getByRole("button", { name: "Spočítat cenu" });
  if (isPhone(page)) {
    await expect(links).toBeHidden();
    await expect(price).toBeHidden();
    return;
  }
  await expect(links.getByRole("link")).toHaveText(["Projekty", "Kontakt"]);
  await expect(links).toBeVisible();
  await expect(price).toBeHidden();
  await page.mouse.move(400, 500);
  await page.mouse.wheel(0, 1600);
  await expect(links).toBeHidden();
  await expect(price).toBeVisible();
  await page.mouse.wheel(0, -200);
  await expect(links).toBeVisible();
  await page.setViewportSize({ width: 1100, height: 900 });
  await expect(links).toBeHidden();
  await page.goto("/projekty");
  await page.setViewportSize({ width: 1101, height: 900 });
  await expect(links).toBeVisible();
  await expect(price).toBeVisible();
  await expect(links.getByRole("link", { name: "Projekty" })).toHaveAttribute("aria-current", "page");
});

test("brackets hold the current page in the header, the menu and the footer and snap under the mouse", async ({ page }) => {
  await visit(page, "/cookies");
  const places = [page.getByRole("contentinfo").getByRole("navigation", { name: "Právní informace" })];
  await expect(places[0].locator("[aria-current=page]")).toHaveText("Cookies");
  await visit(page, "/projekty");
  if (!isPhone(page)) places.push(page.getByRole("navigation", { name: "Hlavní menu" }));
  await page.getByRole("button", { name: "Otevřít menu" }).click();
  const menu = page.getByRole("dialog", { name: "Menu" }).getByRole("navigation");
  await expect(menu.locator("[data-held]")).toHaveCount(1);
  await expect(menu.getByRole("link", { name: "Projekty" })).toHaveAttribute("aria-current", "page");
  if (isPhone(page)) return;
  await page.keyboard.press("Escape");
  const link = places[1].getByRole("link", { name: "Projekty" });
  await expect(places[1].locator("[data-held]")).toHaveCount(1);
  await page.waitForTimeout(1500);
  await link.hover();
  await expect(link.locator("[data-held] i").first()).toHaveCSS("animation-name", (await page.evaluate(() => matchMedia("(prefers-reduced-motion: reduce)").matches)) ? "none" : "snap");
});

test("the header links sit on whole pixels so their text stays sharp", async ({ page }) => {
  test.skip(isPhone(page), "the links are only on wide screens");
  for (const width of [1280, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    await visit(page, "/projekty");
    const links = page.getByRole("navigation", { name: "Hlavní menu" }).getByRole("link");
    const offPixel = () =>
      links.evaluateAll((nodes) => Math.max(...nodes.map((node) => Math.abs(node.getBoundingClientRect().x - Math.round(node.getBoundingClientRect().x)))));
    await expect.poll(offPixel, { message: `${width} px` }).toBeLessThan(0.02);
  }
});

test("D-043 the header links return even when the page scrolls up slowly", async ({ page }) => {
  test.skip(isPhone(page), "the links are only on wide screens");
  await visit(page, "/");
  const links = page.getByRole("navigation", { name: "Hlavní menu" });
  await page.mouse.move(400, 500);
  await page.mouse.wheel(0, 1600);
  await expect(links).toBeHidden();
  await page.evaluate(async () => {
    const frame = () => new Promise((resolve) => requestAnimationFrame(resolve));
    for (let step = 0; step < 12; step++) {
      window.scrollBy({ top: -10, behavior: "instant" });
      await frame();
      await frame();
      window.dispatchEvent(new Event("scroll"));
      await frame();
      await frame();
    }
  });
  await expect(links).toBeVisible();
});

test("an unknown address says there is nothing and offers a way out", async ({ page }) => {
  await quiet(page);
  const response = await page.goto("/tohle-neexistuje");
  expect(response?.status()).toBe(404);
  await expect(page).toHaveTitle(/Stránka nenalezena/);
  await expect(page.getByRole("heading", { level: 1, name: "Tady nic není" })).toBeVisible();
  await expect(page.getByRole("main").getByRole("link", { name: "Projekty" })).toHaveAttribute("href", "/projekty");
  await page.getByRole("main").getByRole("link", { name: "Na úvodní stránku" }).click();
  await expect(page).toHaveURL(/\/$/);
});

test("nothing blurred runs behind the 404 page", async ({ page }) => {
  await visit(page, "/tohle-neexistuje");
  await page.mouse.move(400, 500);
  const blurred = await page.evaluate(
    () => [...document.querySelectorAll("body, body *")].filter((node) => getComputedStyle(node).filter.includes("blur")).length
  );
  expect(blurred).toBe(0);
});

test("a crashed page shows contacts and can be tried again", async ({ page }) => {
  await visit(page, "/");
  await page.evaluate(() => {
    const original = String.prototype.replace;
    Object.assign(window, { repair: () => (String.prototype.replace = original) });
    String.prototype.replace = function (this: string, ...args: unknown[]) {
      if (String((args[0] as RegExp)?.source).includes("d{3}")) throw new Error("test crash");
      return (original as (...rest: unknown[]) => string).apply(this, args);
    } as typeof original;
  });
  await page.getByRole("region", { name: "Kalkulačka ceny" }).getByText("Chci systém").click();
  const main = page.getByRole("main");
  await expect(main.getByRole("heading", { level: 1, name: "Stránka spadla" })).toBeInViewport();
  await expect(main.getByRole("link", { name: "+420 774 377 630" })).toHaveAttribute("href", "tel:+420774377630");
  await expect(main.getByRole("link", { name: "bob.cermak.dev@gmail.com" })).toBeVisible();
  await page.evaluate(() => (window as unknown as { repair: () => void }).repair());
  await main.getByRole("button", { name: "Zkusit znovu" }).click();
  await expect(page.getByRole("region", { name: "Kalkulačka ceny" })).toBeVisible();
});

for (const motion of ["reduce", "no-preference"] as const) {
  test.describe(`logo intro, motion ${motion}`, () => {
    test.use({ contextOptions: { reducedMotion: motion } });

    test("the logo draws itself on load only when motion is allowed", async ({ page }) => {
      await page.addInitScript(() => {
        const ended = new Set<string>();
        Object.assign(window, { ended });
        addEventListener("animationend", (event) => {
          if ((event.target as Element).closest("header")) ended.add(event.animationName);
        });
      });
      await page.goto("/tohle-neexistuje");
      const ended = () => page.evaluate(() => [...(window as unknown as { ended: Set<string> }).ended].sort());
      if (motion === "reduce") {
        await page.waitForTimeout(1500);
        expect(await ended()).toEqual([]);
      } else await expect.poll(ended).toEqual(["mark", "pop", "slide"]);
      await expect(page.locator("header > a")).toContainText("Bob Čermák");
    });
  });
}

test.describe("drawn lines", () => {
  test.use({ contextOptions: { reducedMotion: "no-preference" } });

  const watchLine = (page: Page, selector: string) =>
    page.evaluate((query) => {
      const seen = new Set<number>();
      Object.assign(window, { seen });
      const line = document.querySelector(query)!;
      const read = () => {
        const offset = Math.abs(parseFloat(getComputedStyle(line).strokeDashoffset));
        if (offset > 0.05 && offset < 0.95) seen.add(Math.round(offset * 100));
        requestAnimationFrame(read);
      };
      read();
    }, selector);
  const steps = (page: Page) => page.evaluate(() => (window as unknown as { seen: Set<number> }).seen.size);

  test("the logo under the mouse is drawn step by step", async ({ page }) => {
    test.skip(isPhone(page), "needs a mouse");
    await visit(page, "/tohle-neexistuje");
    await page.waitForTimeout(2000);
    await watchLine(page, '[data-logo="line"]');
    await page.locator("header > a").hover();
    await expect.poll(() => steps(page)).toBeGreaterThan(5);
  });

  const INK = "rgb(11, 12, 10)";
  const LIME = "rgb(198, 255, 26)";
  const lookAt = (logo: Locator, time: number) =>
    logo.evaluate((element, currentTime) => {
      element.getAnimations({ subtree: true }).forEach((run) => {
        if (run instanceof CSSTransition) return;
        run.pause();
        run.currentTime = currentTime;
      });
      const style = (part: string) => {
        const found = element.querySelector(`[data-logo="${part}"]`);
        return found && getComputedStyle(found);
      };
      return { halo: style("halo")?.opacity, line: style("line")?.stroke, paint: style("paint")?.stroke };
    }, time);

  test("the logo on a dark surface is written in ink over lime, never lime over white", async ({ page }) => {
    test.skip(isPhone(page), "needs a mouse");
    await visit(page, "/");
    await menuButton(page).click();
    await page.waitForTimeout(1600);
    const logo = menu(page).locator("[data-logo=mark]").locator("..");
    await logo.hover();
    expect(await lookAt(logo, 500)).toMatchObject({ line: INK, paint: LIME });
  });

  test("the logo is drawn over in its new colour when the surface changes", async ({ page }) => {
    await visit(page, "/");
    await page.waitForTimeout(2500);
    await page.evaluate(() => {
      const seen = window as unknown as { tinted: number };
      seen.tinted = 0;
      new MutationObserver((list) =>
        list.forEach(({ addedNodes }) => addedNodes.forEach((node) => node instanceof Element && node.matches("[data-logo=old]") && seen.tinted++))
      ).observe(document.querySelector("header > a")!, { childList: true, subtree: true });
    });
    await page.locator("#kontakt").evaluate((section) => window.scrollTo(0, section.getBoundingClientRect().top + window.scrollY + 20));
    await expect.poll(() => page.evaluate(() => (window as unknown as { tinted: number }).tinted)).toBeGreaterThan(0);
    await expect(page.locator("[data-logo=old]")).toHaveCount(0);
    await expect(page.locator("header > a [data-logo=line]")).toHaveCSS("stroke", LIME);
  });

  test("the small logo on black never turns black on black", async ({ page }) => {
    test.skip(isPhone(page), "needs a mouse");
    await visit(page, "/");
    await page.locator("#kontakt").evaluate((section) => window.scrollTo(0, section.getBoundingClientRect().top + window.scrollY + 20));
    const logo = page.locator("header > a");
    await expect(page.locator("header[data-surface]")).toHaveAttribute("data-surface", "dark");
    await expect(logo).toHaveAttribute("data-compact");
    await page.waitForTimeout(2000);
    await logo.locator("[data-logo=mark]").hover();
    expect(await lookAt(logo, 500)).toMatchObject({ halo: "0", line: INK });
    expect(await lookAt(logo, 900)).toMatchObject({ line: LIME });
  });

  test("the menu items arrive with the menu and leave with it", async ({ page }) => {
    await visit(page, "/");
    const moving = () =>
      page.locator("[data-items] > *").evaluateAll((items) => items.filter((item) => item.getAnimations({ subtree: true }).some((run) => run.playState === "running" && !(run instanceof CSSTransition))).length);
    const drawn = () =>
      menu(page).locator('[data-logo="line"], [data-logo="name"]').evaluateAll((parts) => parts.filter((part) => part.getAnimations().length > 0).length);
    await menuButton(page).click();
    await expect.poll(drawn).toBeGreaterThan(5);
    await expect.poll(moving).toBeGreaterThan(5);
    await expect.poll(moving).toBe(0);
    await expect(menu(page).getByRole("link", { name: "Projekty" })).toHaveCSS("opacity", "1");
    await page.keyboard.press("Escape");
    expect(await moving()).toBeGreaterThan(5);
    await expect(page.locator("dialog[data-closing]")).toHaveCount(0);
    await menuButton(page).click();
    await page.waitForTimeout(1500);
    await expect(menu(page).getByRole("link", { name: "Projekty" })).toHaveCSS("opacity", "1");
  });

  test("the knot is tied in calm colours and the cursor is visible on the cross", async ({ page }, info) => {
    test.skip(info.project.name !== "desktop", "needs a mouse");
    await visit(page, "/");
    await page.waitForTimeout(1500);
    const box = (await menuButton(page).boundingBox())!;
    await page.mouse.move(box.x + 20, box.y + 90);
    await page.mouse.move(box.x + 25, box.y + 25, { steps: 4 });
    await page.mouse.down();
    await page.mouse.up();
    await page.waitForTimeout(500);
    const cross = menu(page).getByRole("button", { name: "Zavřít menu" });
    await expect(cross).toHaveCSS("color", "rgb(198, 255, 26)");
    await expect(cross).toHaveCSS("scale", "none");
    await page.waitForTimeout(1300);
    await expect(cross).toHaveCSS("background-color", "rgb(198, 255, 26)");
    await page.mouse.move(box.x + 30, box.y + 30, { steps: 3 });
    await expect(page.locator('[data-cursor="lock"]')).toHaveAttribute("data-dark", "");
  });

  test("the logo keeps its size in the menu and the links are easy to hit", async ({ page }) => {
    await visit(page, "/projekty");
    await page.waitForTimeout(1500);
    const size = await page.locator("header > a [data-logo=mark]").boundingBox();
    await menuButton(page).click();
    await page.waitForTimeout(1600);
    expect(await menu(page).locator("[data-logo=mark]").boundingBox()).toEqual(size);
    const link = await menu(page).getByRole("link", { name: "Kontakt" }).boundingBox();
    expect(link!.height).toBeGreaterThan(52);
  });

  test("the menu stays closed after going back and forward", async ({ page }) => {
    await visit(page, "/projekty");
    await page.locator("header > a").click();
    await expect(page).toHaveURL(/\/$/);
    await menuButton(page).click();
    await expect(menu(page)).toBeVisible();
    await page.goBack();
    await expect(page).toHaveURL(/projekty/);
    await page.goForward();
    await expect(page).toHaveURL(/\/$/);
    await page.waitForTimeout(1000);
    await expect(menu(page)).toBeHidden();
  });

  test("the zero of 404 leaves a wide screen whole and the digits ignore the mouse", async ({ page }) => {
    test.skip(isPhone(page), "needs a mouse and a wide screen");
    await page.setViewportSize({ width: 1920, height: 950 });
    await visit(page, "/tohle-neexistuje");
    await page.waitForTimeout(2600);
    const right = await page.locator("[data-digit] path").nth(2).boundingBox();
    await page.mouse.move(right!.x + right!.width / 2, right!.y + right!.height / 2, { steps: 4 });
    const trip = await page.evaluate(async () => {
      const digits = [...document.querySelectorAll("[data-digit] path")];
      const zero = digits[1];
      const halfZero = (zero.closest("svg")!.parentElement!.clientWidth / 1200) * 186;
      let furthest = 0;
      let redrawn = false;
      const end = performance.now() + 5000;
      while (performance.now() < end) {
        const box = zero.getBoundingClientRect();
        furthest = Math.max(furthest, box.left + box.width / 2 - halfZero);
        redrawn ||= digits.some((digit) => digit.getAnimations().length > 0);
        await new Promise((resolve) => requestAnimationFrame(resolve));
      }
      return { furthest, redrawn };
    });
    expect(trip.redrawn).toBe(false);
    expect(trip.furthest).toBeGreaterThan(1920);
  });

  test("every part of the footer comes in once and stays", async ({ page }) => {
    await visit(page, "/tohle-neexistuje");
    const states = () =>
      page.locator("footer [data-enter]").evaluateAll((parts) => parts.map((part) => ({ waits: part.getAnimations().length > 0, opacity: getComputedStyle(part).opacity, transform: getComputedStyle(part).transform })));
    expect(await states()).toHaveLength(9);
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await expect.poll(states, { timeout: 8000 }).toEqual(Array(9).fill({ waits: false, opacity: "1", transform: "none" }));
  });

  test("the logo in the footer is drawn step by step", async ({ page }) => {
    await visit(page, "/tohle-neexistuje");
    await watchLine(page, "[data-footer-mark] path");
    await page.locator("[data-footer-mark]").scrollIntoViewIfNeeded();
    await expect.poll(() => steps(page)).toBeGreaterThan(5);
  });
});

test("the outlined button keeps its outline in the fill colour under the mouse", async ({ page }) => {
  test.skip(isPhone(page), "needs a mouse");
  await visit(page, "/tohle-neexistuje");
  const button = page.getByRole("main").getByRole("link", { name: "Projekty" });
  await button.hover();
  await expect(button).toHaveCSS("color", "rgb(198, 255, 26)");
  await expect(button.locator("span").first()).toHaveCSS("box-shadow", /rgb\(11, 12, 10\) 0px 0px 0px 2px inset/);
});

for (const width of [320, 390, 768, 1024, 1440]) {
  test(`nothing overflows sideways at ${width} px`, async ({ page }) => {
    test.skip(isPhone(page) !== width < 900, "covered by the other project");
    await page.setViewportSize({ width, height: 800 });
    for (const path of ["/", "/projekty", "/tohle-neexistuje"]) {
      await page.goto(path);
      const wide = await page.evaluate(() => {
        window.scrollTo(9999, 0);
        return window.scrollX;
      });
      expect(wide, path).toBe(0);
      const frame = await page.locator("footer *").evaluateAll((nodes) =>
        nodes.filter((node) => !(node instanceof SVGElement) && node.getBoundingClientRect().right > innerWidth + 1).length
      );
      expect(frame, path).toBe(0);
    }
  });
}