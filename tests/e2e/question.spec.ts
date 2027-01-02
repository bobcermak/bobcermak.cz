import { expect, test, type Page } from "@playwright/test";
import { open, quiet } from "../support/forms";
import { FAKE_URL } from "../support/ports.mjs";

type Recorded = { path: string; created?: boolean; body: Record<string, unknown> };

const setMode = (mode: Record<string, boolean> = {}) =>
  fetch(`${FAKE_URL}/__mode`, { method: "POST", body: JSON.stringify(mode) });
const sent = async (path: string) => {
  const log: Recorded[] = await (await fetch(`${FAKE_URL}/__log`)).json();
  return log.filter((item) => item.path === path);
};
const fields = (page: Page) => {
  const section = page.getByRole("region", { name: "Máte dotaz?" });
  return {
    section,
    name: section.getByRole("textbox", { name: "Jméno" }),
    contact: section.getByRole("textbox", { name: "E-mail nebo telefon" }),
    message: section.getByRole("textbox", { name: "Na co se chcete zeptat" }),
    send: section.getByRole("button", { name: "Poslat dotaz" }),
    error: section.getByRole("alert").filter({ hasText: /\S/ }),
  };
};
const start = async (page: Page) => {
  await open(page, "Máte dotaz?");
  return fields(page);
};

test.beforeEach(() => setMode());

test("AC-028.1 the error disappears while typing", async ({ page }) => {
  const form = await start(page);
  await form.send.click();
  await expect(form.error).toHaveCount(2);
  await form.contact.fill("jan@vasefirma.cz");
  await expect(form.error).toHaveCount(1);
  await form.message.fill("Web");
  await expect(form.error).toHaveCount(0);
  expect(await sent("/rest/v1/messages")).toHaveLength(0);
});

test("AC-016.6 a number gets a country code, asks when to call and shows the confirmation", async ({ page }) => {
  const form = await start(page);
  await form.contact.pressSequentially("777123456");
  await expect(form.contact).toHaveValue("777 123 456");
  await form.section.getByRole("button", { name: /Předvolba Česko/ }).click();
  await page.getByRole("dialog", { name: "Předvolba země" }).getByRole("button", { name: "Slovensko +421" }).click();
  await expect(form.section.getByRole("button", { name: /Předvolba Slovensko/ })).toBeVisible();
  await form.section.getByRole("radio", { name: /Večer/ }).check();
  await form.message.fill("Zavolejte prosím.");
  await form.send.click();
  await expect(page.getByRole("dialog")).toContainText("Zavolám vám na +421 777 123 456 večer");
  const [row] = await sent("/rest/v1/messages");
  expect(row.body).toMatchObject({ phone: "+421777123456", call_window: "vecer", email: null });
  expect(await sent("/emails")).toHaveLength(1);
});

test("AC-016.6 takes a pasted foreign code and stops a short number in the form", async ({ page }) => {
  const form = await start(page);
  await form.contact.fill("+33 612 345 678");
  await expect(form.section.getByRole("button", { name: "Předvolba Francie +33, změnit" })).toBeVisible();
  await expect(form.section.getByRole("textbox", { name: "Vlastní předvolba země bez plus" })).toHaveValue("33");
  await form.contact.fill("+420 777");
  await form.message.fill("Dotaz");
  await form.send.click();
  await expect(form.error).toContainText("Za předvolbou +420 má být 9 číslic");
  expect(await sent("/rest/v1/messages")).toHaveLength(0);
});

test("offers the right domain for a mistyped address", async ({ page }) => {
  const form = await start(page);
  await form.contact.fill("jan@seznma.cz");
  await form.section.getByRole("button", { name: /Nemysleli jste/ }).click();
  await expect(form.contact).toHaveValue("jan@seznam.cz");
});

test("AC-016.5 keeps the unfinished question, lets it be deleted and brought back, and forgets it once sent", async ({ page }) => {
  let form = await start(page);
  await form.message.fill("Rozepsaný dotaz");
  await expect(form.section.getByText("Uloženo")).toBeVisible();
  await page.reload();
  form = fields(page);
  await expect(form.message).toHaveValue("Rozepsaný dotaz");
  await expect(form.section.getByText("Z minula")).toBeVisible();
  await form.section.getByRole("button", { name: "Smazat" }).click();
  await expect(form.message).toHaveValue("");
  await form.section.getByRole("button", { name: "Zpět" }).click();
  await expect(form.message).toHaveValue("Rozepsaný dotaz");
  await form.contact.fill("jan@vasefirma.cz");
  await page.waitForTimeout(1000);
  await form.send.click();
  await expect(page.getByRole("dialog")).toContainText("jan@vasefirma.cz");
  await page.reload();
  await expect(fields(page).message).toHaveValue("");
});

test("a starter button begins the question", async ({ page }) => {
  const form = await start(page);
  await form.section.getByRole("button", { name: "Cena" }).click();
  await expect(form.message).toHaveValue("Kolik by stál ");
  await form.message.fill("Vlastní text");
  await form.section.getByRole("button", { name: "Termín" }).click();
  await expect(form.message).toHaveValue("Potřebujeme to spustit do ");
});

test("AC-028.4 the e-mail is filled in the calculator too", async ({ page }) => {
  const form = await start(page);
  await form.name.fill("Jana");
  await form.contact.fill("jana@vasefirma.cz");
  await form.message.click();
  const calculator = page.getByRole("region", { name: "Kalkulačka ceny" });
  await calculator.getByRole("radio", { name: "Chci zkontrolovat web" }).check();
  await calculator.getByRole("button", { name: "Chci kontrolu" }).click();
  await expect(calculator.getByRole("textbox", { name: "E-mail" })).toHaveValue("jana@vasefirma.cz");
  await page.reload();
  await expect(fields(page).contact).toHaveValue("jana@vasefirma.cz");
});

test("AC-016.7 a retry after a failure keeps the data and makes one row", async ({ page }) => {
  await setMode({ rejectEmail: true });
  const form = await start(page);
  await form.contact.fill("jan@vasefirma.cz");
  await form.message.fill("Dotaz");
  await form.send.click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("Nepodařilo se to odeslat");
  await expect(form.message).toHaveValue("Dotaz");
  await fetch(`${FAKE_URL}/__mode`, { method: "POST", body: JSON.stringify({ keepData: true }) });
  await dialog.getByRole("button", { name: "Zkusit znovu" }).click();
  await expect(page.getByRole("dialog")).toContainText("Odpovím do 24 hodin");
  const rows = await sent("/rest/v1/messages");
  expect(rows.filter((item) => item.created)).toHaveLength(1);
});

test("keeps the phone number and the e-mail one tap away", async ({ page }) => {
  await quiet(page);
  await page.goto("/#napis-mi");
  const { section } = fields(page);
  await expect(section.getByRole("link", { name: "+420 774 377 630" })).toHaveAttribute("href", "tel:+420774377630");
  await expect(section.getByRole("link", { name: "bob.cermak.dev@gmail.com" })).toHaveAttribute("href", "mailto:bob.cermak.dev@gmail.com");
});

test("the error on black is a lime bubble and the field is outlined in coral", async ({ page }) => {
  const form = await start(page);
  await form.send.click();
  const bubble = form.error.first().locator("span").first();
  await expect(bubble).toHaveCSS("background-color", "rgb(198, 255, 26)");
  await expect(form.contact).toHaveCSS("border-top-color", "rgb(255, 122, 98)");
});

test("copying shows its icon and turns it into a tick", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  const { section } = await start(page);
  const copy = section.getByRole("button", { name: "Kopírovat" }).first();
  const icon = section.locator("button:has([aria-live]) svg path").first();
  await expect(icon).toHaveAttribute("d", /^M9 9H20/);
  await copy.click();
  await expect(section.getByText("Zkopírováno")).toBeVisible();
  await expect(icon).toHaveAttribute("d", /^M4 12\.5/);
});

test("a changed text is swapped with an animation and leaves nothing behind", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const { section } = await start(page);
  const words = section.locator("button [aria-live]").first();
  await section.getByRole("button", { name: "Kopírovat" }).first().click();
  const ghost = words.locator("[aria-hidden=true]");
  await expect(ghost).toHaveText("Kopírovat");
  await expect(ghost).toHaveCount(0);
  await expect(words).toHaveText("Zkopírováno");
  await expect(words).toHaveText("Kopírovat");
});

test("the browser can offer the name and the e-mail", async ({ page }) => {
  const { section } = await start(page);
  await expect(section.getByLabel("Jméno")).toHaveAttribute("name", "name");
  await expect(section.getByLabel("Jméno")).toHaveAttribute("autocomplete", "name");
  await expect(section.getByLabel("E-mail nebo telefon")).toHaveAttribute("name", "email");
});

test("AC-016.6 the number is checked while it is typed and keeps its groups and caret", async ({ page }) => {
  const form = await start(page);
  const caret = () => form.contact.evaluate((input: HTMLInputElement) => `${input.value.slice(0, input.selectionStart!)}|${input.value.slice(input.selectionStart!)}`);
  await form.contact.pressSequentially("77712345");
  await expect(form.contact).toHaveAttribute("autocomplete", "tel");
  await expect(form.section.getByText("8/9")).toBeVisible();
  await expect(form.error).toContainText("má být 9 číslic, teď jich je 8");
  await form.contact.press("Backspace");
  await expect(form.error).toContainText("teď jich je 7");
  await form.contact.pressSequentially("56789");
  await expect(form.contact).toHaveValue("777 123 456");
  await expect(form.error).toHaveCount(0);
  for (const key of ["ArrowLeft", "ArrowLeft", "ArrowLeft", "ArrowLeft", "Backspace"]) await form.contact.press(key);
  expect(await caret()).toBe("777 12|4 56");
  await form.contact.press("Delete");
  await form.contact.press("3");
  expect(await caret()).toBe("777 123| 56");
  await form.contact.press("Delete");
  expect(await caret()).toBe("777 123| 6");
});

test("the drawn cursor stays above the dial with country codes", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop", "needs a mouse");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const form = await start(page);
  await form.contact.pressSequentially("777");
  await form.section.getByRole("button", { name: /Předvolba Česko/ }).click();
  await expect(page.getByRole("dialog", { name: "Předvolba země" })).toBeVisible();
  const order = () => page.evaluate(() => {
    const [cursor, dial] = [document.querySelector<HTMLElement>("[data-cursor-corner]")!, document.querySelector<HTMLElement>("[role=dialog][popover]")!];
    cursor.style.pointerEvents = "auto";
    const box = cursor.getBoundingClientRect();
    const stack = document.elementsFromPoint(box.left + 2, box.top + 2);
    return [stack.indexOf(cursor) >= 0, dial.contains(stack[0])];
  });
  await expect.poll(order).toEqual([true, false]);
});

test("the links and choices answer the mouse", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop", "needs a mouse");
  const form = await start(page);
  const fill = (name: string) =>
    form.section.getByRole("button", { name }).evaluate((element) => getComputedStyle(element, "::before").clipPath);
  expect(await fill("Cena")).toBe("inset(0px 100% 0px 0px)");
  await form.section.getByRole("button", { name: "Cena" }).hover();
  await expect.poll(() => fill("Cena")).toBe("inset(0px)");
  const phone = form.section.getByRole("link", { name: /^\+420/ }).locator("[data-brush]");
  await phone.hover();
  await expect.poll(() => phone.evaluate((element) => getComputedStyle(element, "::before").clipPath)).toBe("inset(0px)");
});

test("a typed foreign code moves on to the number and the dial leaves no trace", async ({ page }) => {
  const form = await start(page);
  await form.contact.pressSequentially("777123456");
  await form.section.getByRole("button", { name: /Předvolba Česko/ }).click();
  await page.getByRole("dialog", { name: "Předvolba země" }).getByRole("button", { name: "Jiná země" }).click();
  await expect(page.locator("[popover][aria-label='Předvolba země']")).toHaveCount(0);
  await form.section.getByRole("textbox", { name: "Vlastní předvolba země bez plus" }).pressSequentially("33");
  await expect(form.contact).toBeFocused();
  await expect(form.section.getByRole("button", { name: /Předvolba Francie/ })).toBeVisible();
});

const barHeight = (line: Element) => {
  const { clipPath } = getComputedStyle(line);
  const full = (line as HTMLElement).offsetHeight;
  const [, share = "0", pixels = "0"] = /inset\((?:calc\()?(?:([\d.]+)% ?)?(?:([-+ ]*[\d.]+)px)?/.exec(clipPath) ?? [];
  return full - (full * Number(share)) / 100 - Number(pixels.replace(/ /g, ""));
};
test("the bar under a link springs into a block and the letters are never cut", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop", "needs a mouse");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const { section } = await start(page);
  const link = section.getByRole("link", { name: "z kalkulačky" });
  const bar = link.locator("[data-bar]");
  const height = () => bar.evaluate(barHeight);
  const starts = () => link.evaluate((root) => [...root.querySelectorAll("[data-letter]")].map((letter) => letter.getAnimations().map((run) => run.startTime)));
  await expect.poll(height).toBeLessThan(6);
  await link.hover();
  const first = await starts();
  expect(first.every((runs) => runs.length === 1)).toBe(true);
  await page.mouse.move(5, 5);
  await link.hover();
  const second = await starts();
  second.forEach((runs, index) => runs.forEach((time) => expect([null, first[index][0]]).toContain(time)));
  await expect.poll(height).toBeGreaterThan(24);
  await page.mouse.move(5, 5);
  await expect.poll(height).toBeLessThan(6);
});

test("with less motion the bar still marks the link and the letters stay", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop", "needs a mouse");
  const { section } = await start(page);
  const link = section.getByRole("link", { name: "z kalkulačky" });
  await link.hover();
  expect(await link.locator("[data-bar]").evaluate(barHeight)).toBeGreaterThan(24);
  expect(await link.evaluate((root) => root.getAnimations({ subtree: true }).length)).toBe(0);
});