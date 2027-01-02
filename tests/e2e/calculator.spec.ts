import { expect, test, type Locator, type Page } from "@playwright/test";
import { fillCalculator, open, quiet, sendCalculation } from "../support/forms";
import { FAKE_URL } from "../support/ports.mjs";

type Recorded = { path: string; created?: boolean; body: Record<string, unknown> };
const setMode = (mode: Record<string, boolean> = {}) => fetch(`${FAKE_URL}/__mode`, { method: "POST", body: JSON.stringify(mode) });
const sent = async (path: string) => {
  const log: Recorded[] = await (await fetch(`${FAKE_URL}/__log`)).json();
  return log.filter((item) => item.path === path);
};
const created = async () => (await sent("/rest/v1/leads")).filter((item) => item.created);
const region = (page: Page) => page.getByRole("region", { name: "Kalkulačka ceny" });
const start = (page: Page) => open(page, "Kalkulačka ceny");
const radio = (section: Locator, name: string | RegExp) => section.getByRole("radio", { name });
const box = (section: Locator, name: string | RegExp) => section.getByRole("checkbox", { name });
const press = (section: Locator, name: string) => section.getByRole("button", { name, exact: true }).click();
const price = (section: Locator, text: string) => expect(section.getByRole("status").filter({ hasText: text })).toBeAttached();
const error = (section: Locator) => section.getByRole("alert").filter({ hasText: /\S/ });
const toScope = async (section: Locator) => {
  await press(section, "Pokračovat na funkce");
  await press(section, "Pokračovat na rozsah");
};

test.beforeEach(() => setMode());

test("AC-001.5 every base offers its own functions and keeps the choice on the way back", async ({ page }) => {
  const section = await start(page);
  const bases: [string, string, string, string, string][] = [
    ["Chci být vidět", "START", "Lokální SEO", "Jednorázově 9 900 Kč", "Jednorázově 16 800 Kč"],
    ["Chci být vidět", "BYZNYS", "Online rezervace termínů", "Jednorázově 29 900 Kč", "Jednorázově 52 700 Kč"],
    ["Chci prodávat", "E-shop", "Zákaznický účet", "Jednorázově 62 700 Kč", "Jednorázově 75 600 Kč"],
    ["Chci aplikaci", "Aplikace na míru", "Logo", "Jednorázově od 89 000 Kč", "Jednorázově od 95 900 Kč"],
    ["Chci značku", "Logo", "Vizitky", "Jednorázově 6 900 Kč", "Jednorázově 8 390 Kč"],
    ["Chci zlepšit web", "Lokální SEO", "Automat na recenze", "Jednorázově 6 900 Kč", "Jednorázově 9 900 Kč"],
    ["Chci AI", "Chatbot na web", "Lokální SEO", "Jednorázově 12 900 Kč", "Jednorázově 19 800 Kč"],
  ];
  for (const [need, option, item, before, after] of bases) {
    await radio(section, need).check();
    await radio(section, option).check();
    await price(section, before);
    await press(section, "Pokračovat na funkce");
    await box(section, new RegExp(`^${item}`)).check();
    await price(section, after);
    await expect(section.getByRole("listitem").filter({ hasText: item }).first()).toBeVisible();
    await press(section, "Zpět");
    await expect(radio(section, option)).toBeChecked();
    await price(section, after);
    await press(section, "Pokračovat na funkce");
    await box(section, new RegExp(`^${item}`)).uncheck();
    await price(section, before);
    await press(section, "Zpět");
  }
});

test("AC-001.6 asks only for an e-mail, a note and the consent and sends the choice with the price", async ({ page }) => {
  const section = await start(page);
  await toScope(section);
  await press(section, "Poslat s touto cenou");
  await expect(section.getByRole("textbox")).toHaveCount(2);
  await press(section, "Poslat kalkulaci");
  await expect(error(section)).toHaveCount(2);
  await expect(section.getByRole("textbox", { name: "E-mail" })).toBeFocused();
  await section.getByRole("textbox", { name: "E-mail" }).fill("jan@vasefirma.cz");
  await expect(error(section)).toHaveCount(1);
  await press(section, "Poslat kalkulaci");
  await expect(box(section, /Souhlasím/)).toBeFocused();
  await expect(error(section)).toContainText("Zaškrtněte prosím souhlas");
  expect(await sent("/rest/v1/leads")).toHaveLength(0);
  await box(section, /Souhlasím/).check();
  await expect(error(section)).toHaveCount(0);
  await section.getByRole("textbox", { name: "Poznámka, nepovinná" }).fill("Jsme autoservis.");
  await press(section, "Poslat kalkulaci");
  const confirmation = page.getByRole("dialog", { name: "Mám to." });
  await expect(confirmation).toContainText("BYZNYS, 29 900 Kč. Ozvu se do 24 hodin.");
  await expect(confirmation).toContainText("Kopie s cenou jde i na váš e-mail.");
  const [row] = await sent("/rest/v1/leads");
  expect(row.body).toMatchObject({ email: "jan@vasefirma.cz", note: "Jsme autoservis.", project_type: "byznys", pages: 7, one_time: 29900, yearly_price: 6000, monthly: 0 });
  expect(JSON.stringify((await sent("/emails")).map(({ body }) => body))).toContain("Jsme autoservis.");
  await confirmation.getByRole("button", { name: "Zpět na web" }).click();
  await expect(radio(section, "BYZNYS")).toBeChecked();
});

test("AC-001.7 a system goes without a function and one makes its price exact", async ({ page }) => {
  const section = await start(page);
  await radio(section, "Chci systém").check();
  await price(section, "Jednorázově od 45 700 Kč. Ročně za správu 12 000 Kč");
  await expect(section.getByText("Cena se zpřesní, jakmile vyberete funkci.").first()).toBeAttached();
  await expect(radio(section, "Víc funkcí dohromady")).toHaveCount(0);
  await press(section, "Pokračovat na funkce");
  const next = section.getByRole("button", { name: "Pokračovat na rozsah" });
  await expect(next).toBeVisible();
  const { width } = (await next.boundingBox())!;
  await box(section, /Přehled poptávek/).check();
  await price(section, "Jednorázově 45 700 Kč. Ročně za správu 12 000 Kč");
  expect((await next.boundingBox())!.width).toBeCloseTo(width, 0);
  await box(section, /Přehled poptávek/).uncheck();
  await price(section, "Jednorázově od 45 700 Kč");
  await next.click();
  await press(section, "Poslat s touto cenou");
  await section.getByRole("textbox", { name: "E-mail" }).fill("jan@vasefirma.cz");
  await box(section, /Souhlasím/).check();
  await press(section, "Poslat kalkulaci");
  await expect(page.getByRole("dialog")).toContainText("od 45 700 Kč");
  const [row] = await sent("/rest/v1/leads");
  expect(row.body).toMatchObject({ one_time: 45700, price_from: true, extras: ["function-open"] });
});

test("AC-001.9 START with more pages offers BYZNYS and has no rush", async ({ page }) => {
  const section = await start(page);
  await radio(section, "START").check();
  await toScope(section);
  await expect(radio(section, "Do 3 týdnů")).toHaveCount(0);
  await expect(radio(section, "3 stránky")).toBeChecked();
  await radio(section, "4 stránky").click();
  const offer = section.getByRole("status").filter({ hasText: "už umí jen BYZNYS" });
  await expect(offer).toContainText("je o 20 000 Kč dražší");
  await price(section, "Jednorázově 9 900 Kč");
  await section.getByRole("button", { name: "Zůstat u 3" }).click();
  await expect(offer).toHaveCount(0);
  await expect(radio(section, "3 stránky")).toBeChecked();
  await radio(section, "9 stránek").click();
  await expect(offer).toContainText("je o 26 000 Kč dražší");
  await press(section, "Přejít na BYZNYS");
  await price(section, "Jednorázově 35 900 Kč");
  await expect(radio(section, "9 stránek")).toBeChecked();
});

test("AC-001.9 a blocked option says why and the way out works", async ({ page }) => {
  const section = await start(page);
  await toScope(section);
  await radio(section, /^Měsíčně/).check();
  await price(section, "Měsíčně 1 990 Kč");
  await expect(section.getByText("Nejméně na 24 měsíců, celkem 47 760 Kč")).toBeVisible();
  await expect(radio(section, /Do 3 týdnů/)).toBeDisabled();
  await expect(section.getByText("Spěch nejde s předplatným.")).toBeVisible();
  await section.getByRole("button", { name: "Přejít na jednorázovou platbu" }).click();
  await radio(section, /Do 3 týdnů/).check();
  await price(section, "Jednorázově 35 900 Kč");
  await expect(radio(section, /^Měsíčně/)).toBeDisabled();
  await section.getByRole("button", { name: "Zrušit spěch a platit měsíčně" }).click();
  await expect(radio(section, /^Měsíčně/)).toBeChecked();
  await section.getByRole("button", { name: "2. Funkce" }).click();
  await box(section, /Online rezervace termínů/).check();
  const notice = section.getByRole("status").filter({ hasText: "Předplatné jde jen bez funkcí systému." });
  await expect(notice).toBeVisible();
  await notice.getByRole("button", { name: "Zpět" }).click();
  await expect(box(section, /Online rezervace termínů/)).not.toBeChecked();
  await price(section, "Měsíčně 1 990 Kč");
  await box(section, /Online rezervace termínů/).check();
  await press(section, "Pokračovat na rozsah");
  await expect(section.getByText("Předplatné jde jen bez funkcí systému.")).toBeVisible();
  await section.getByRole("button", { name: "Upravit funkce" }).click();
  await expect(box(section, /Online rezervace termínů/)).toBeChecked();
});

test("AC-001.10 the third step changes the price at once and all prices stay in sight", async ({ page }) => {
  const phone = (page.viewportSize()?.width ?? 0) < 900;
  const section = await start(page);
  await toScope(section);
  const steps: [RegExp, string, string[]][] = [
    [/^9 stránek/, "Jednorázově 35 900 Kč", ["35 900 Kč", "6 000 Kč", "41 900 Kč"]],
    [/Do 3 týdnů/, "Jednorázově 43 100 Kč", ["43 100 Kč", "49 100 Kč"]],
    [/^PÉČE/, "Měsíčně 2 490 Kč", ["43 100 Kč", "6 000 Kč", "2 490 Kč", "78 980 Kč"]],
  ];
  for (const [option, spoken, shown] of steps) {
    await radio(section, option).check();
    await price(section, spoken);
    const place = section.locator(phone ? "[data-price-bar]" : "[data-price-column]");
    for (const text of shown) await expect(place.getByText(text).and(page.locator(":not(.sr-only)")).first()).toBeInViewport();
  }
  for (const title of ["Kolik stránek?", "Jak chcete platit?"]) {
    await section.getByText(title).scrollIntoViewIfNeeded();
    await expect(section.locator(phone ? "[data-price-bar]" : "[data-price-column]").getByText("78 980 Kč").and(page.locator(":not(.sr-only)")).first()).toBeInViewport();
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
});

test("AC-002.2 when nothing gets through the contact is shown, the data stay and the second failure offers a reload", async ({ page }) => {
  await setMode({ rejectDb: true, rejectEmail: true });
  const section = await fillCalculator(page);
  await sendCalculation(section).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("+420 774 377 630");
  await dialog.getByRole("button", { name: "Zavřít" }).click();
  await expect(section.getByText("Výběr i e-mail zůstaly.")).toContainText("bob.cermak.dev@gmail.com");
  await expect(section.getByRole("textbox", { name: "E-mail" })).toHaveValue("zakaznik@example.com");
  await press(section, "Poslat znovu");
  await expect(dialog).toContainText("Ani podruhé to nevyšlo.");
  await setMode();
  await dialog.getByRole("button", { name: "Obnovit stránku" }).click();
  await page.waitForTimeout(1500);
  await expect(section.getByRole("textbox", { name: "E-mail" })).toHaveValue("zakaznik@example.com");
  await expect(box(section, /Souhlasím/)).toBeChecked();
  await price(section, "Jednorázově 35 800 Kč");
  await sendCalculation(section).click();
  await expect(page.getByRole("dialog", { name: "Mám to." })).toBeVisible();
});

test("AC-002.5 a retry after a reload makes one row and one pair of e-mails", async ({ page }) => {
  await setMode({ loseReplies: true });
  const section = await fillCalculator(page);
  await sendCalculation(section).click();
  await expect(page.getByRole("dialog", { name: /Nepodařilo/ })).toBeVisible({ timeout: 25_000 });
  await setMode({ keepData: true });
  await page.reload();
  await page.waitForTimeout(1500);
  await sendCalculation(section).click();
  await expect(page.getByRole("dialog", { name: "Mám to." })).toBeVisible();
  expect(await created()).toHaveLength(1);
  const keys = (await sent("/emails")).map((item) => JSON.stringify((item as unknown as { headers: Record<string, string> }).headers["idempotency-key"]));
  expect(new Set(keys).size).toBe(2);
});

test("AC-002.6 a silent server ends with a failure in time and the form explains the wait", async ({ page }) => {
  test.setTimeout(60_000);
  await setMode({ hangDb: true, hangEmail: true });
  const section = await fillCalculator(page);
  const sentAt = Date.now();
  await sendCalculation(section).click();
  await expect(section.getByText("Trvá to déle než obvykle.")).toBeVisible({ timeout: 6000 });
  await expect(page.getByRole("dialog")).toContainText("Nepodařilo se to odeslat", { timeout: 20_000 });
  expect(Date.now() - sentAt).toBeLessThan(16_500);
  await expect(section.getByText("Trvá to déle než obvykle.")).toHaveCount(0);
  await price(section, "Jednorázově 35 800 Kč");
});

test("a refused discount shows the new price and sends it only after a confirmation", async ({ page }) => {
  await page.addInitScript(() => {
    if (!sessionStorage.getItem("bc-calculator")) localStorage.setItem("bc-discount-v1", `${Date.now()}.${"A".repeat(43)}`);
  });
  const section = await fillCalculator(page);
  await price(section, "Jednorázově 34 010 Kč");
  await sendCalculation(section).click();
  await expect(section.getByText("Cena se mezitím změnila.").locator("..")).toContainText("Místo 34 010 Kč je to 35 800 Kč. Slevu 5 % nejde uplatnit");
  expect(await sent("/rest/v1/leads")).toHaveLength(0);
  await expect(section.getByRole("button", { name: "Upravit výběr" })).toBeVisible();
  await press(section, "Poslat za 35 800 Kč");
  await expect(page.getByRole("dialog")).toContainText("35 800 Kč");
  const [row] = await sent("/rest/v1/leads");
  expect(row.body).toMatchObject({ one_time: 35800 });
  expect(row.body.discount_found_at ?? null).toBeNull();
});

// Contrast of a text with the nearest painted background behind it
const contrast = (text: Locator) =>
  text.evaluate((node) => {
    const canvas = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
    const rgba = (color: string) => {
      canvas.clearRect(0, 0, 1, 1);
      canvas.fillStyle = color;
      canvas.fillRect(0, 0, 1, 1);
      return [...canvas.getImageData(0, 0, 1, 1).data];
    };
    const light = (color: number[]) => {
      const [r, g, b] = color.slice(0, 3).map((part) => (part / 255 <= 0.04045 ? part / 255 / 12.92 : ((part / 255 + 0.055) / 1.055) ** 2.4));
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    let behind: Element | null = node;
    while (behind && rgba(getComputedStyle(behind).backgroundColor)[3] < 255) behind = behind.parentElement;
    const pair = [light(rgba(getComputedStyle(node).color)), light(behind ? rgba(getComputedStyle(behind).backgroundColor) : [255, 255, 255])];
    return (Math.max(...pair) + 0.05) / (Math.min(...pair) + 0.05);
  });
const fixTypo = async (section: Locator) => {
  const email = section.getByRole("textbox", { name: "E-mail" });
  await email.fill("jan@gmial.com");
  const hint = section.getByRole("button", { name: /Nemysleli jste/ });
  await expect(hint).toContainText("jan@gmail.com");
  expect(await contrast(hint)).toBeGreaterThan(7);
  expect(await contrast(hint.getByText("Opravit"))).toBeGreaterThan(7);
  await hint.getByText("Opravit").click();
  await expect(email).toHaveValue("jan@gmail.com");
  await expect(email).toHaveAttribute("name", "email");
  await expect(hint).toHaveCount(0);
};

test("the at sign offers known domains and a starter begins the note", async ({ page }) => {
  const section = await fillCalculator(page, "");
  const email = section.getByRole("textbox", { name: "E-mail" });
  const domains = section.getByRole("group", { name: "Doplnit konec e-mailu" }).getByRole("button");
  await email.pressSequentially("jan@");
  await expect(domains).toHaveText(["seznam.cz", "gmail.com", "email.cz"]);
  await email.pressSequentially("g");
  await expect(domains).toHaveText(["gmail.com"]);
  await domains.first().click();
  await expect(email).toHaveValue("jan@gmail.com");
  await expect(email).toBeFocused();
  await expect(domains).toHaveCount(0);
  await section.getByRole("button", { name: "Termín", exact: true }).click();
  await expect(section.getByRole("textbox", { name: /^Poznámka/ })).toHaveValue("Potřebujeme to spustit do ");
});

test("the browser can offer the e-mail and its name changes nothing in what is sent", async ({ page }) => {
  const section = await fillCalculator(page, "jan@vasefirma.cz");
  const email = section.getByRole("textbox", { name: "E-mail" });
  await expect(email).toHaveAttribute("name", "email");
  await expect(email).toHaveAttribute("autocomplete", "email");
  const data = await section.locator("form").evaluate((form: HTMLFormElement) => [...new FormData(form)].filter(([name]) => ["email", "company"].includes(name)));
  expect(data.sort()).toEqual([["company", ""], ["email", "jan@vasefirma.cz"]]);
  await sendCalculation(section).click();
  await expect(page.getByRole("dialog", { name: "Mám to." })).toBeVisible();
  const rows = await created();
  expect(rows).toHaveLength(1);
  expect(rows[0].body).toMatchObject({ email: "jan@vasefirma.cz" });
  expect(await sent("/emails")).toHaveLength(2);
});

test("a filled trap for robots still sends nothing", async ({ page }) => {
  const section = await fillCalculator(page, "jan@vasefirma.cz");
  await section.locator("input[name=company]").evaluate((input: HTMLInputElement) => (input.value = "Robot"));
  await sendCalculation(section).click();
  await page.waitForTimeout(2000);
  expect(await sent("/rest/v1/leads")).toHaveLength(0);
  expect(await sent("/emails")).toHaveLength(0);
});

test("a typo in the e-mail is fixed by one tap on the home page", async ({ page }) => {
  const section = await start(page);
  await toScope(section);
  await press(section, "Poslat s touto cenou");
  await fixTypo(section);
});

test("a typo in the e-mail is fixed by one tap after coming from the panel", async ({ page }) => {
  await quiet(page);
  await page.goto("/projekty");
  await page.locator("header[data-ready]").waitFor({ state: "attached" });
  if ((page.viewportSize()?.width ?? 0) < 900) await page.getByRole("button", { name: "Otevřít menu" }).click();
  await page.getByRole("button", { name: "Spočítat cenu" }).click();
  await page.getByRole("dialog", { name: "Rychlá kalkulačka" }).getByRole("link", { name: "Pokračovat v kalkulačce" }).click();
  const section = region(page);
  await toScope(section);
  await press(section, "Poslat s touto cenou");
  await fixTypo(section);
});

test("AC-017.5 the choice from the panel has the same price and moves to the home page", async ({ page }) => {
  await quiet(page);
  await page.goto("/projekty");
  await page.locator("header[data-ready]").waitFor({ state: "attached" });
  const panel = page.getByRole("dialog", { name: "Rychlá kalkulačka" });
  const phone = (page.viewportSize()?.width ?? 0) < 900;
  if (phone) await page.getByRole("button", { name: "Otevřít menu" }).click();
  await page.getByRole("button", { name: "Spočítat cenu" }).click();
  await expect(panel.getByRole("radio")).toHaveCount(8);
  await panel.getByRole("radio", { name: /Chci prodávat/ }).check();
  await price(panel, "Jednorázově 57 700 Kč. Ročně za správu 12 000 Kč");
  await panel.getByRole("link", { name: "Pokračovat v kalkulačce" }).click();
  const section = region(page);
  await expect(radio(section, "Chci prodávat")).toBeChecked();
  await expect(radio(section, "Vouchery")).toBeChecked();
  await price(section, "Jednorázově 57 700 Kč. Ročně za správu 12 000 Kč");
});

test("AC-021.1 the check can be chosen in both places and is sent from the first step", async ({ page }) => {
  const section = await start(page);
  await expect(page.locator("#ceny").getByText("Chci zkontrolovat web")).toBeVisible();
  await radio(section, "Chci zkontrolovat web").check();
  await price(section, "Jednorázově 3 900 Kč");
  await radio(section, "Kontrola systému").check();
  await price(section, "Jednorázově od 6 900 Kč");
  await press(section, "Chci kontrolu");
  await expect(section.getByRole("textbox", { name: "Adresa webu, nebo co systém dělá" })).toBeVisible();
});

test("the assistant has no price and opens the call window", async ({ page }) => {
  const section = await start(page);
  await radio(section, "Chci AI").check();
  await radio(section, "Asistent na míru").check();
  await price(section, "Řeknu ji po krátkém hovoru.");
  await expect(section.getByRole("button", { name: "Odeslat", exact: true })).toHaveCount(0);
  await press(section, "Domluvit hovor");
  await expect(page.getByRole("dialog")).toBeVisible();
});

test("a link presets the choice, a reload keeps what was changed since", async ({ page }) => {
  await quiet(page);
  await page.goto("/?chci=prodavat&polozky=byznys,eshop,lang,nesmysl#kalkulacka");
  const section = region(page);
  await expect(radio(section, "E-shop")).toBeChecked();
  await price(section, "Jednorázově 68 600 Kč");
  await press(section, "Pokračovat na funkce");
  await section.getByRole("button", { name: "Přidat jazyk" }).click();
  await price(section, "Jednorázově 74 500 Kč");
  await page.reload();
  await expect(box(section, /Další jazyk/)).toBeChecked();
  await price(section, "Jednorázově 74 500 Kč");
  const need = page.locator("#ceny details").nth(0);
  await need.locator("summary").scrollIntoViewIfNeeded();
  await need.getByRole("link", { name: "Spočítat přesně" }).click();
  await expect(radio(section, "START")).toBeChecked();
  await price(section, "Jednorázově 9 900 Kč");
});

test.describe("with motion", () => {
  test.use({ contextOptions: { reducedMotion: "no-preference" } });

  test("steps, cards and sheets end where they should and nothing stays behind", async ({ page }) => {
    const section = await start(page);
    await press(section, "Pokračovat na funkce");
    await expect(section.getByText("Co k tomu přidat?")).toBeVisible();
    await page.waitForTimeout(1500);
    await box(section, /Online rezervace termínů/).check();
    await expect(section.locator("form ~ svg")).toHaveCount(1);
    await expect(section.locator("form ~ svg")).toHaveCount(0);
    await press(section, "Pokračovat na rozsah");
    await expect(section.getByText("Kolik stránek?")).toBeVisible();
    await page.waitForTimeout(1500);
    await radio(section, "12 a víc stránek").check();
    await page.waitForTimeout(2000);
    await price(section, "Jednorázově od 64 700 Kč");
    const left = await section.evaluate((root) => ({
      ghosts: root.querySelectorAll("[data-column] > [inert]").length,
      drawings: root.querySelectorAll("form ~ svg").length,
      amount: root.querySelector<HTMLElement>("[data-price-column] [data-amount]")!.textContent,
    }));
    expect(left).toEqual({ ghosts: 0, drawings: 0, amount: "od 64 700 Kč" });
  });

  test("AC-017.1 the panel grows from the pressed button and closes back into it", async ({ page }) => {
    await quiet(page);
    await page.goto("/projekty");
    await page.locator("header[data-ready]").waitFor({ state: "attached" });
    await page.waitForTimeout(2500);
    const phone = (page.viewportSize()?.width ?? 0) < 900;
    const menuButton = page.getByRole("button", { name: "Otevřít menu" });
    const origin = phone ? menuButton : page.locator("header").getByRole("button", { name: "Spočítat cenu" });
    const middle = (await origin.boundingBox())!;
    if (phone) {
      await menuButton.click();
      await page.waitForTimeout(1600);
    }
    await page.getByRole("button", { name: "Spočítat cenu" }).click();
    const centre = (name: string) =>
      page.locator(`dialog[aria-label="${name}"]`).evaluate((dialog) => {
        const layer = [...dialog.querySelectorAll<HTMLElement>("[data-layer]")].at(-1)!;
        const [, x, y] = /at ([\d.-]+)px ([\d.-]+)px/.exec(layer.style.clipPath) ?? [];
        return { x: Number(x) + layer.getBoundingClientRect().left, y: Number(y) };
      });
    const expected = { x: middle.x + middle.width / 2, y: middle.y + middle.height / 2 };
    if (!phone) {
      const opening = await centre("Rychlá kalkulačka");
      expect(Math.abs(opening.x - expected.x)).toBeLessThan(2);
      expect(Math.abs(opening.y - expected.y)).toBeLessThan(2);
    }
    await page.waitForTimeout(1600);
    await page.keyboard.press("Escape");
    await page.waitForTimeout(350);
    const closing = await centre("Rychlá kalkulačka");
    expect(Math.abs(closing.x - expected.x)).toBeLessThan(2);
    expect(Math.abs(closing.y - expected.y)).toBeLessThan(2);
    await expect(page.locator('dialog[aria-label="Rychlá kalkulačka"]')).toBeHidden();
  });
});

test.describe("under the mouse", () => {
  test.use({ contextOptions: { reducedMotion: "no-preference" } });

  test("buttons that jump out next to the mouse end in their full size", async ({ page }, info) => {
    test.skip(info.project.name === "mobil", "a phone has no mouse");
    const section = await start(page);
    for (const name of ["Pokračovat na funkce", "Rozsah doladíme spolu, poslat rovnou"]) {
      await press(section, name);
      await expect(section.getByRole("button", { name, exact: true })).toHaveCount(0);
      const row = (await section.locator("[data-actions]").boundingBox())!;
      for (let step = 0; step < 50; step += 1) {
        await page.mouse.move(row.x + 250 + (step % 9), row.y + 25 + (step % 5));
        await page.waitForTimeout(10);
      }
      await page.waitForTimeout(1200);
      const sizes = await section.locator("[data-actions] button").evaluateAll((buttons) =>
        (buttons as HTMLElement[]).map((button) => button.getBoundingClientRect().width / button.offsetWidth)
      );
      for (const size of sizes) expect(size).toBeCloseTo(1, 2);
    }
  });

  test("a sheet under the mouse lifts smoothly and the area it reacts to stays", async ({ page }, info) => {
    test.skip(info.project.name === "mobil", "a phone has no hover");
    const section = await start(page);
    await toScope(section);
    const spot = section.locator("label", { has: page.locator('[name="pages"]') }).nth(9);
    await spot.scrollIntoViewIfNeeded();
    await page.waitForTimeout(1200);
    const before = await spot.boundingBox();
    await spot.evaluate((label) => {
      const sheet = label.querySelector("[data-sheet]")!;
      const places = new Set<string>();
      Object.assign(window, { places });
      const read = () => {
        places.add(getComputedStyle(sheet).translate);
        requestAnimationFrame(read);
      };
      read();
    });
    await spot.hover();
    await page.waitForTimeout(700);
    expect(await page.evaluate(() => (window as unknown as { places: Set<string> }).places.size)).toBeGreaterThan(5);
    expect(await spot.boundingBox()).toEqual(before);
  });
});