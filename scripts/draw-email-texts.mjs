import { existsSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

const root = fileURLToPath(new URL("..", import.meta.url));
const INK = "#0b0c0a";
const LIME = "#c6ff1a";
const WHITE = "#ffffff";
const HEADING = { font: "Unbounded", weight: 700, spacing: "-.03em" };
const BODY = { font: "Onest", weight: 700, spacing: "0" };
const on = (color, background) => ({ color, background });
// A text on a white band is transparent with a white outline, so it stays readable when a client darkens the band
const ON_WHITE = on(INK, null);
const TEXTS = {
  "n-rozpis": { text: "Co se do ceny počítá", size: 22, ...HEADING, ...ON_WHITE },
  "n-vyber": { text: "Co si vybral", size: 22, ...HEADING, ...ON_WHITE },
  "n-dal": { text: "Co bude dál", size: 22, ...HEADING, ...on(WHITE, INK) },
  "n-spocitejte": { text: "Mezitím si spočítejte cenu.", size: 22, ...HEADING, ...ON_WHITE },
  "b-upresnit-2": { text: "Upřesnit zadání", size: 17, ...BODY, ...on(INK, LIME) },
  "b-spocitat-2": { text: "Spočítat cenu", size: 17, ...BODY, ...on(INK, LIME) },
  "b-projekty": { text: "Moje projekty", size: 17, ...BODY, ...on(INK, LIME) },
  "b-odpovedet": { text: "Odpovědět zákazníkovi", size: 17, ...BODY, ...on(INK, LIME) },
  "b-web": { text: "bobcermak.cz", size: 15, ...BODY, ...on(INK, LIME) },
  "b-sipka-cerna": { text: "→", size: 17, ...BODY, ...on(INK, LIME) },
  "k-zadani": { text: "Zadání", size: 17, ...BODY, ...on(WHITE, INK) },
  "k-navrh": { text: "Návrh", size: 17, ...BODY, ...on(WHITE, INK) },
  "k-vyvoj": { text: "Vývoj", size: 17, ...BODY, ...on(WHITE, INK) },
  "k-upravy": { text: "Úpravy", size: 17, ...BODY, ...on(WHITE, INK) },
  "k-spusteni": { text: "Spuštění", size: 17, ...BODY, ...on(WHITE, INK) },
  "v-prectu": { text: "Přečtu si to", size: 18, ...BODY, ...ON_WHITE },
  "v-cena": { text: "Řeknu cenu předem", size: 18, ...BODY, ...ON_WHITE },
};
for (let step = 1; step <= 5; step += 1) TEXTS[`c-${step}`] = { text: String(step), size: 30, ...HEADING, ...on(LIME, INK) };
// Amounts are put together from single characters, so any price has our font
const GLYPHS = [..."0123456789"].map((digit) => [digit, digit]).concat([["kc", "Kč"], ["od", "od"]]);
for (const [name, colors] of [["l", on(INK, LIME)], ["t", on(LIME, INK)]]) {
  for (const [key, text] of GLYPHS) TEXTS[`p-${name}-${key}`] = { text, size: 56, ...HEADING, spacing: "-.05em", ...colors, tight: true };
}
const span = ([name, { text, size, font, weight, spacing, color, background, tight }]) =>
  `<span id="${name}" style="position:absolute;left:0;top:0;visibility:hidden;box-sizing:border-box;white-space:nowrap;` +
  `padding:${tight ? "0 3px 0 1px" : "2px"};font:${weight} ${size}px/1.2 ${font};letter-spacing:${spacing};color:${color};` +
  `${background ? `background:${background}` : "-webkit-text-stroke:3px #fff;paint-order:stroke fill"}">${text}</span>`;
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({ deviceScaleFactor: 2 });
  await page.setContent(
    '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Unbounded:wght@700&family=Onest:wght@700&display=swap">' +
      `<body style="margin:0;background:transparent">${Object.entries(TEXTS).map(span).join("")}`,
    { waitUntil: "networkidle" }
  );
  const loaded = await page.evaluate(async () => {
    const faces = await Promise.all(["Unbounded", "Onest"].map((font) => document.fonts.load(`700 20px ${font}`, "aříčžK5")));
    return faces.every((found) => found.length > 0);
  });
  if (!loaded) throw new Error("Písma se nenačetla.");
  const sizes = {};
  for (const [name, { text }] of Object.entries(TEXTS)) {
    const [width, height] = await page.evaluate((id) => {
      document.querySelectorAll("span").forEach((item) => (item.style.visibility = item.id === id ? "visible" : "hidden"));
      const item = document.getElementById(id);
      const box = item.getBoundingClientRect();
      item.style.width = `${Math.ceil(box.width)}px`;
      item.style.height = `${Math.ceil(box.height)}px`;
      return [Math.ceil(box.width), Math.ceil(box.height)];
    }, name);
    sizes[name] = { text, width, height };
    const file = `${root}public/email/${name}.png`;
    // A sent e-mail may still use the file, a changed text needs a new name
    if (existsSync(file)) continue;
    await page.screenshot({ path: file, clip: { x: 0, y: 0, width, height }, omitBackground: true });
    console.info(`${name}.png ${width}×${height}`);
  }
  const rows = Object.entries(sizes).map(([name, { text, width, height }]) => `  "${name}": { text: ${JSON.stringify(text)}, width: ${width}, height: ${height} },`);
  writeFileSync(`${root}components/emails/mail/textImages.ts`, `// Written by scripts/draw-email-texts.mjs\nexport const TEXT_IMAGES = {\n${rows.join("\n")}\n};\nexport type TextImageName = keyof typeof TEXT_IMAGES;`);
} finally {
  await browser.close();
}