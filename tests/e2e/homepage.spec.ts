import { expect, test, type Locator, type Page } from "@playwright/test";
import { quiet } from "../support/forms";

const ORDER = [
  "[data-hero]", "#sluzby", "[data-figures]", "#projekty", "[data-plans]", "[data-benefits]", "#postup", "[data-case]", "#lupa", "#ceny",
  "#kalkulacka", "#voucher", "#otazky", "#bob", "#kontakt", "#napis-mi",
];
const FUTURE = ["/lupa", "/vouchery", "/vouchery/darovat"];
const NEW_SECTIONS = ["#sluzby", "#projekty", "[data-plans]", "#postup", "[data-case]", "#lupa", "#ceny", "#voucher", "#otazky", "#bob"];
const TEXTS = [
  "DPF Renovace", "Vlastní a soutěžní", "Web i data patří vám.", "Zkoušíte rozpracovanou verzi.", "Autoservis, který prodává online",
  "Do 7 stránek a administrace, kde si obsah měníte sami", "62 700 Kč", "9 900 Kč", "Chybu proti zadání opravím zdarma.", "roční správa od 6 000 Kč",
  "S projektem Lumio jsme vyhráli", "Web se systémem, který za vás hlídá poptávky", "bob.cermak.dev@gmail.com", "+420 774 377 630",
];
const isPhone = (page: Page) => (page.viewportSize()?.width ?? 0) < 900;
const visit = async (page: Page) => {
  await quiet(page);
  await page.goto("/");
  await expect(page.locator("header[data-ready]")).toBeAttached();
};
const layer = (page: Page) => page.locator("[data-preview-layer]");
const center = async (page: Page, element: Locator) => {
  await element.evaluate((node) => node.scrollIntoView({ block: "center", behavior: "instant" }));
  await page.waitForTimeout(150);
};
// Every text is laid out, painted and not folded away
const expectReadable = async (page: Page) => {
  for (const text of TEXTS) {
    const found = page.locator("body").getByText(text).filter({ visible: true }).first();
    await expect(found, text).toBeVisible();
    const seen = await found.evaluate((node) => {
      let opacity = 1;
      for (let element: Element | null = node; element; element = element.parentElement) opacity *= Number(getComputedStyle(element).opacity);
      return opacity;
    });
    expect(seen, text).toBeGreaterThan(0.9);
  }
};

test("AC-004.1 the sections stand in the agreed order", async ({ page }) => {
  await visit(page);
  for (const selector of ORDER) await expect(page.locator(selector), selector).toHaveCount(1);
  const tops = await page.evaluate(
    (selectors) => selectors.map((selector) => document.querySelector(selector)!.getBoundingClientRect().top + scrollY),
    ORDER
  );
  expect(tops).toEqual([...tops].sort((a, b) => a - b));
});

test("a broken anchor in the address keeps the homepage", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await quiet(page);
  await page.goto("/#sleva-100%");
  await expect(page.locator("header[data-ready]")).toBeAttached();
  await page.waitForTimeout(500);
  await expect(page.locator("#bob")).toBeAttached();
  expect(errors).toEqual([]);
});

test("nothing makes the page wider than the screen", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#bob")).toBeAttached();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  expect(await page.evaluate(() => window.innerWidth)).toBe(page.viewportSize()!.width);
});
test("AC-004.4 every link of the new sections leads somewhere", async ({ page, request }) => {
  await visit(page);
  const hrefs = await page.locator(NEW_SECTIONS.map((section) => `${section} a`).join(", ")).evaluateAll((links) => links.map((link) => link.getAttribute("href") ?? ""));
  expect(hrefs.length).toBeGreaterThan(30);
  for (const href of new Set(hrefs)) {
    if (FUTURE.includes(href) || href.startsWith("https://")) continue;
    expect(href).toMatch(/^\//);
    const url = new URL(href, page.url());
    expect((await request.get(url.pathname)).status(), href).toBe(200);
    if (url.hash) await expect(page.locator(url.hash), href).toHaveCount(1);
  }
  const web = page.locator("[data-case]").getByRole("link", { name: "Prohlédnout web" });
  await expect(web).toHaveAttribute("target", "_blank");
  await expect(web).toHaveAttribute("rel", /noopener/);
});

test("AC-004.4 every button of the new sections does something with the keyboard", async ({ page }) => {
  await visit(page);
  const tabs = page.locator("#sluzby").getByRole("button");
  await expect(tabs).toHaveCount(4);
  await tabs.nth(2).focus();
  await page.keyboard.press("Enter");
  await expect(tabs.nth(2)).toHaveAttribute("aria-pressed", "true");
  await expect(tabs.nth(0)).toHaveAttribute("aria-pressed", "false");

  const plans = page.locator("[data-plans]");
  await plans.getByRole("radio", { name: "Začínám" }).focus();
  await page.keyboard.press("ArrowDown");
  await expect(plans.getByRole("radio", { name: "Rostu" })).toBeChecked();
  await expect(plans.locator("[aria-hidden]").getByText("29 900 Kč")).toBeVisible();
  await expect(plans.locator("[data-price]").first()).toBeHidden();
  await expect(plans.getByRole("link", { name: "Upravit v kalkulačce" }).filter({ visible: true })).toHaveAttribute("href", "/?chci=byt-videt&polozky=byznys#kalkulacka");

  for (const id of ["#ceny", "#otazky"]) {
    const folds = page.locator(`${id} details`);
    await expect(folds.nth(0)).toHaveAttribute("open", "");
    await expect(page.locator(`${id} details[open]`)).toHaveCount(1);
    await folds.nth(1).locator("summary").focus();
    await page.keyboard.press("Enter");
    await expect(folds.nth(1)).toHaveAttribute("open", "");
    await expect(folds.nth(0)).not.toHaveAttribute("open", "");
    await page.keyboard.press("Enter");
    await expect(page.locator(`${id} details[open]`)).toHaveCount(0);
  }
  const buttons = await page.locator(NEW_SECTIONS.map((section) => `${section} button`).join(", ")).allTextContents();
  expect(buttons.map((text) => text.trim())).toEqual(["Web", "Systém", "AI", "Aplikace", "", "Podívat se"]);
});

test("a need opens the calculator and carries the choice in the address", async ({ page }) => {
  await visit(page);
  const need = page.locator("#ceny details").nth(2);
  await need.locator("summary").click();
  await need.getByRole("link", { name: "Spočítat přesně" }).click();
  await expect(page).toHaveURL(/\/\?chci=prodavat&polozky=byznys,vouchers#kalkulacka$/);
  await expect(page.locator("#kalkulacka")).toBeInViewport();
});

test("the invitation carries the typed address outside the link", async ({ page }) => {
  await visit(page);
  const section = page.locator("#lupa");
  const field = section.getByRole("textbox", { name: "Adresa webu" });
  await field.fill("nesmysl");
  await section.getByRole("button", { name: "Podívat se" }).click();
  await expect(section.getByRole("alert")).toHaveText(/Zadejte adresu ve tvaru vasefirma\.cz\./);
  await expect(field).toHaveAttribute("aria-invalid", "true");
  await expect(field).toBeFocused();
  await field.fill("https://www.Firma.cz/kontakt");
  await expect(field).not.toHaveAttribute("aria-invalid", "true");
  await field.press("Enter");
  await expect(page).toHaveURL(/\/lupa$/);
  expect(await page.evaluate(() => sessionStorage.getItem("bc-lupa-v1"))).toBe("www.firma.cz");
});

test("the line of Jsem Bob falls behind the next section at 62 % of the width", async ({ page }, info) => {
  for (const width of info.project.name === "desktop" ? [1000, 1440, 1920, 2560] : [360, 390, 768]) {
    await page.setViewportSize({ width, height: 900 });
    await visit(page);
    const place = () =>
      page.locator("#bob").evaluate((section) => {
        const line = [...section.querySelectorAll<SVGPathElement>("[data-word] > path")].find((path) => path.getClientRects().length)!;
        const box = section.getBoundingClientRect();
        const points = Array.from({ length: 400 }, (_, step) => line.getPointAtLength((line.getTotalLength() * step) / 399).matrixTransform(line.getScreenCTM()!));
        const exit = points.find(({ y }) => y >= box.bottom);
        return exit ? Math.round(((exit.x - box.left) / box.width) * 100) : 0;
      });
    await expect.poll(place, String(width)).toBeGreaterThanOrEqual(60);
    expect(await place(), String(width)).toBeLessThanOrEqual(64);
  }
});

test("a click on the answer closes it, selecting its text does not", async ({ page }) => {
  await visit(page);
  const fold = page.locator("#otazky details").nth(1);
  const answer = fold.locator("[data-fold-body]");
  await fold.locator("summary").click();
  await expect(fold).toHaveAttribute("open", "");
  await answer.evaluate((text) => {
    window.getSelection()!.selectAllChildren(text);
    (text as HTMLElement).click();
  });
  await expect(fold).toHaveAttribute("open", "");
  await page.evaluate(() => window.getSelection()!.removeAllRanges());
  if (isPhone(page)) return void (await answer.click());
  await answer.hover();
  const cross = page.locator("[data-cursor=cross]");
  if (await page.evaluate(() => matchMedia("(prefers-reduced-motion: no-preference)").matches)) await expect(cross).toHaveCount(1);
  await answer.click();
  await expect(fold).not.toHaveAttribute("open");
});

test("the missing video of a client keeps its button and says why it does not play", async ({ page }) => {
  await visit(page);
  await page.locator("[data-case]").getByRole("button", { name: /Přehrát video/ }).click();
  await expect(page.getByRole("status").filter({ hasText: "Video klienta tu ještě není." })).toBeVisible();
  await expect(page.locator("[data-case] video")).toHaveCount(0);
});

test("AC-004.6 every sample outside the live web is marked in the code, not in the text", async ({ page }) => {
  await visit(page);
  expect(await page.locator("[data-sample]").count()).toBeGreaterThanOrEqual(3);
  expect(await page.locator("body").innerText()).not.toMatch(/ukázka/i);
  const bare = await page.evaluate(() => {
    const texts = document.createTreeWalker(document.querySelector("main")!, NodeFilter.SHOW_TEXT);
    const missing: string[] = [];
    while (texts.nextNode()) {
      const { nodeValue, parentElement } = texts.currentNode;
      if (nodeValue?.includes("[DOPLNIT]") && !parentElement?.closest("[data-sample]")) missing.push(nodeValue);
    }
    return missing;
  });
  expect(bare).toEqual([]);
});

test("AC-004.7 everything is readable and links work without JavaScript", async ({ browser }, info) => {
  const { viewport } = info.project.use;
  const context = await browser.newContext({ javaScriptEnabled: false, viewport });
  const page = await context.newPage();
  await page.goto("/");
  await expectReadable(page);
  await page.screenshot({ path: info.outputPath("no-script.png"), fullPage: true });
  await page.getByRole("link", { name: "Všechny projekty" }).click();
  await expect(page).toHaveURL(/\/projekty$/);
  await context.close();
});

test("AC-004.7 everything is readable when the script of the page fails", async ({ page }) => {
  await quiet(page);
  await page.route(/_next\/static\/.*\.js/, (route) => route.abort());
  await page.goto("/");
  await page.waitForTimeout(6500);
  await expectReadable(page);
});

test("AC-014.1 a review without a video has no play button", async ({ page }) => {
  await visit(page);
  await expect(page.locator("#projekty").getByRole("button", { name: /Přehrát video/ })).toHaveCount(0);
  await expect(page.locator("main video")).toHaveCount(0);
});

test.describe("project previews", () => {
  test("AC-013.1 the picture follows the mouse, shows the right project and lets the click through", async ({ page }) => {
    test.skip(isPhone(page), "needs a mouse");
    await visit(page);
    for (const name of ["DPF Renovace", "Potítko"]) {
      const link = page.locator("#projekty").getByRole("link", { name });
      await center(page, link);
      const box = (await link.boundingBox())!;
      const picture = await link.getAttribute("data-preview");
      await page.mouse.move(box.x + 80, box.y + box.height / 2);
      await expect(layer(page)).toHaveAttribute("data-shown", picture!);
      await expect(layer(page).locator("image").last()).toHaveAttribute("href", picture!);
      await page.waitForTimeout(700);
      const before = (await layer(page).boundingBox())!;
      await page.mouse.move(box.x + box.width - 60, box.y + box.height / 2 + 10, { steps: 5 });
      await page.waitForTimeout(700);
      expect((await layer(page).boundingBox())!.x).toBeGreaterThan(before.x + 50);
      await page.mouse.move(20, 5);
      await expect(layer(page)).not.toHaveAttribute("data-shown");
    }
    const link = page.locator("#projekty").getByRole("link", { name: "Lumio" });
    await center(page, link);
    const box = (await link.boundingBox())!;
    await page.mouse.move(box.x + box.width * 0.7, box.y + box.height / 2);
    await page.waitForTimeout(600);
    await page.mouse.down();
    await page.mouse.up();
    await expect(page).toHaveURL(/\/projekty$/);
  });

  test("AC-013.2 the keyboard shows the picture and opens the link", async ({ page }) => {
    test.skip(isPhone(page), "the phone has the pictures in the list");
    await visit(page);
    const link = page.locator("#projekty").getByRole("link", { name: "DPF Renovace" });
    await center(page, link);
    await page.locator("#projekty").getByRole("link", { name: "CarElectronic" }).focus();
    await page.keyboard.press("Tab");
    await expect(link).toBeFocused();
    await expect(layer(page)).toHaveAttribute("data-shown", /dpf-renovace/);
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/projekty$/);
  });

  test("a picture opened by the keyboard leaves with its row", async ({ page }) => {
    test.skip(isPhone(page), "the phone has the pictures in the list");
    await visit(page);
    const link = page.locator("#projekty").getByRole("link", { name: "DPF Renovace" });
    await center(page, link);
    await page.locator("#projekty").getByRole("link", { name: "CarElectronic" }).focus();
    await page.keyboard.press("Tab");
    await expect(layer(page)).toHaveAttribute("data-shown", /dpf-renovace/);
    await page.evaluate(() => scrollBy({ top: 2000, behavior: "instant" }));
    await expect(link).toBeFocused();
    await expect(layer(page)).not.toHaveAttribute("data-shown");
  });

  test("AC-013.2 a phone has the picture in every row and the finger opens it", async ({ page }) => {
    test.skip(!isPhone(page), "covered by the mouse and the keyboard");
    await visit(page);
    const links = page.locator("#projekty li a");
    await expect(links).toHaveCount(9);
    for (const link of await links.all()) {
      await center(page, link);
      const picture = link.locator("[data-painted] svg");
      await expect(picture).toBeVisible();
      expect((await picture.boundingBox())!.width).toBeGreaterThan(250);
    }
    await links.first().tap();
    await expect(page).toHaveURL(/\/projekty$/);
  });
});

test.describe("with motion", () => {
  test.use({ contextOptions: { reducedMotion: "no-preference" } });

  test("a chosen plan is read out with its final price only", async ({ page }) => {
    await visit(page);
    const plans = page.locator("[data-plans]");
    await center(page, plans);
    const read = await plans.evaluate(async (section) => {
      const seen = new Set<string>();
      const live = section.querySelector("[aria-live]")!;
      section.querySelectorAll<HTMLInputElement>("input")[2].click();
      for (let look = 0; look < 40; look += 1) {
        const panel = [...live.children].find((child) => (child as HTMLElement).offsetHeight > 0)!.cloneNode(true) as HTMLElement;
        panel.querySelectorAll("[aria-hidden=true]").forEach((part) => part.remove());
        seen.add(panel.textContent ?? "");
        await new Promise((resolve) => requestAnimationFrame(resolve));
      }
      return [...seen];
    });
    expect(read).toHaveLength(1);
    expect(read[0]).toMatch(/\d Kč/);
  });

  test("highlighted words of headings are painted by scrolling", async ({ page }) => {
    await visit(page);
    for (const section of ["#projekty", "[data-case]", "#otazky"]) {
      const seen = await page.evaluate(async (path) => {
        const word = document.querySelector(`${path} [data-highlight]`)!;
        const goal = scrollY + word.getBoundingClientRect().top - innerHeight * 0.35;
        const places: number[] = [];
        for (let frame = 0, top = Math.max(0, goal - innerHeight); frame < 160; frame += 1) {
          top = Math.min(goal, top + 14);
          scrollTo({ top, behavior: "instant" });
          await new Promise((resolve) => requestAnimationFrame(resolve));
          places.push(Number(getComputedStyle(word).getPropertyValue("--drawn")));
        }
        return { between: new Set(places.filter((place) => place > 0.01 && place < 0.99)).size, last: places.at(-1) };
      }, section);
      expect(seen.between, section).toBeGreaterThan(8);
      expect(seen.last, section).toBeCloseTo(1, 1);
    }
  });

  test("drawings are drawn stroke by stroke and never pop in", async ({ page }) => {
    test.setTimeout(60_000);
    await visit(page);
    const drawings = {
      card: "#sluzby [data-part=frame]",
      wave: "#projekty [data-worm] path",
      brush: "[data-case-picture] path",
      photo: "#bob [data-photo-paint] path",
    };
    for (const [name, selector] of Object.entries(drawings)) {
      const seen = await page.evaluate(async (path) => {
        const element = document.querySelector(path)!;
        const box = (element.closest("svg") ?? element).getBoundingClientRect();
        const goal = scrollY + box.top + box.height / 2 - innerHeight / 2;
        const places = new Set<number>();
        for (let frame = 0, top = Math.max(0, goal - innerHeight); frame < 260; frame += 1) {
          top = Math.min(goal, top + 14);
          scrollTo({ top, behavior: "instant" });
          await new Promise((resolve) => requestAnimationFrame(resolve));
          const drawn = document.querySelector(path);
          if (drawn) places.add(Math.round(Number.parseFloat(getComputedStyle(drawn).strokeDashoffset) * 100));
        }
        return [...places].filter((place) => place > 0 && place < 100).length;
      }, selector);
      expect(seen, name).toBeGreaterThan(8);
    }
  });

  test("the text of a plan rises word by word on every change", async ({ page }) => {
    await visit(page);
    const plans = page.locator("[data-plans]");
    await center(page, plans);
    await page.waitForTimeout(1500);
    for (const place of [2, 1, 0]) {
      const moving = await plans.evaluate(async (section, index) => {
        section.querySelectorAll<HTMLInputElement>("input")[index].click();
        await new Promise((resolve) => requestAnimationFrame(resolve));
        const text = [...section.querySelectorAll<HTMLElement>("[data-panel]")][index].querySelector("p")!;
        return text.getAnimations({ subtree: true }).filter(({ playState }) => playState === "running").length;
      }, place);
      expect(moving, String(place)).toBeGreaterThan(8);
    }
  });

  test("answers unfold with movement and one stays open", async ({ page }) => {
    await visit(page);
    const folds = page.locator("#otazky details");
    await center(page, folds.nth(1).locator("summary"));
    const heights = await folds.nth(1).evaluate(async (fold) => {
      const seen: number[] = [];
      fold.querySelector("summary")!.click();
      for (let look = 0; look < 40; look += 1) {
        seen.push(Math.round(fold.getBoundingClientRect().height));
        await new Promise((resolve) => requestAnimationFrame(resolve));
      }
      return seen;
    });
    expect(new Set(heights).size).toBeGreaterThan(5);
    await expect(page.locator("#otazky details[open]")).toHaveCount(1);
  });

  test("the signature keeps its place before it loads, so Jsem Bob never jumps", async ({ page }) => {
    await visit(page);
    const signature = page.locator("#bob [data-signature]");
    await expect.poll(() => signature.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
    const shape = await signature.evaluate((image: HTMLImageElement) => [image.width / image.height, image.naturalWidth / image.naturalHeight, Number(image.getAttribute("width")) / Number(image.getAttribute("height"))]);
    expect(Math.abs(shape[0] - shape[2])).toBeLessThan(0.02);
    expect(Math.abs(shape[1] - shape[2])).toBeLessThan(0.02);
  });

  test("Jsem Bob is drawn only once", async ({ page }) => {
    await visit(page);
    const about = page.locator("#bob");
    await center(page, about);
    await expect(about).toHaveAttribute("data-drawn", "", { timeout: 8000 });
    await expect(about.getByRole("img", { name: /avokádem/ })).toBeVisible();
    await expect(about.getByText("S projektem Lumio")).toBeVisible();
    await page.evaluate(() => scrollTo(0, 0));
    await page.waitForTimeout(500);
    await center(page, about);
    const moving = await about.evaluate((node) => node.getAnimations({ subtree: true }).filter(({ playState }) => playState === "running").length);
    expect(moving).toBe(0);
  });

  test("the line of Jsem Bob is drawn by the scroll and stays drawn", async ({ page }) => {
    await visit(page);
    const about = page.locator("#bob");
    const scrollToPart = (part: number) =>
      about.evaluate((section, share) => {
        const { top, height } = section.getBoundingClientRect();
        const from = scrollY + top - innerHeight * 0.55;
        const to = scrollY + top + height - innerHeight;
        scrollTo({ top: from + (to - from) * share, behavior: "instant" });
      }, part);
    const left = () =>
      about.evaluate((section) => {
        const line = [...section.querySelectorAll<SVGPathElement>("[data-word] > path")].find((path) => path.getClientRects().length)!;
        const { strokeDasharray, strokeDashoffset } = getComputedStyle(line);
        return strokeDasharray === "none" ? 0 : Number.parseFloat(strokeDashoffset);
      });
    await scrollToPart(0.5);
    await expect.poll(left).toBeLessThan(0.6);
    await page.waitForTimeout(900);
    expect(await left()).toBeGreaterThan(0.3);
    await scrollToPart(1.02);
    await expect.poll(left).toBe(0);
    await scrollToPart(0.2);
    await page.waitForTimeout(900);
    expect(await left()).toBe(0);
  });

  test("the photo of Bob leans after the mouse or drifts with the scroll", async ({ page }, info) => {
    await visit(page);
    const photo = page.locator("#bob [data-photo]");
    await center(page, page.locator("#bob"));
    await expect(page.locator("#bob")).toHaveAttribute("data-drawn", "", { timeout: 8000 });
    const look = () => photo.evaluate((node) => getComputedStyle(node).transform);
    if (info.project.name === "desktop") {
      const { x, y, width } = (await photo.boundingBox())!;
      await page.mouse.move(x + width + 250, y + 20);
      await page.waitForTimeout(900);
      const right = await look();
      expect(right).toContain("matrix3d");
      await page.mouse.move(x - 60, y + 20, { steps: 4 });
      await page.waitForTimeout(900);
      expect(await look()).not.toBe(right);
      return;
    }
    const before = await look();
    await page.evaluate(() => scrollBy({ top: 200, behavior: "instant" }));
    await page.waitForTimeout(900);
    expect(await look()).not.toBe(before);
  });

  test("a fixed address lets the error fall apart", async ({ page }) => {
    await visit(page);
    const invitation = page.locator("#lupa");
    await invitation.getByRole("button", { name: "Podívat se" }).click();
    await expect(invitation.getByRole("alert")).toContainText("Zadejte adresu");
    const copy = page.locator("body > [aria-hidden=true] [data-word-part]");
    await expect(copy).toHaveCount(0);
    const seen = copy.first().waitFor({ state: "attached", timeout: 3000 });
    await invitation.getByLabel("Adresa webu").fill("firma.cz");
    await seen;
    await expect(invitation.getByRole("alert")).toBeEmpty();
    await expect(copy).toHaveCount(0);
  });

  test("pictures of projects on a phone are painted once", async ({ page }) => {
    test.skip(!isPhone(page), "the mouse paints them on a computer");
    await visit(page);
    const row = page.locator("#projekty li a").nth(1);
    await center(page, row);
    const paint = row.locator("[data-painted] mask path");
    await expect.poll(() => paint.evaluate((path) => Number.parseFloat(getComputedStyle(path).strokeDashoffset)), { timeout: 5000 }).toBeLessThan(0.01);
    await page.evaluate(() => scrollTo(0, 0));
    await page.waitForTimeout(500);
    await center(page, row);
    expect(await paint.evaluate((path) => Number.parseFloat(getComputedStyle(path).strokeDashoffset))).toBeLessThan(0.01);
  });

  test("the whole text is readable after a slow scroll down", async ({ page }) => {
    test.setTimeout(90_000);
    await visit(page);
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    const length = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let top = 0; top < length; top += 350) {
      await page.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), top);
      await page.waitForTimeout(60);
    }
    for (const text of ["Vlastní a soutěžní", "Dáte poslední slovo.", "S projektem Lumio jsme vyhráli"]) {
      const found = page.getByText(text).first();
      await center(page, found);
      await expect.poll(() => found.evaluate((node) => {
        let opacity = 1;
        for (let element: Element | null = node; element; element = element.parentElement) opacity *= Number(getComputedStyle(element).opacity);
        return opacity;
      }), { timeout: 6000 }).toBeGreaterThan(0.9);
    }
    expect(errors).toEqual([]);
  });
});