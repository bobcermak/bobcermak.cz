import { existsSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";
import { ICON_PATHS } from "../components/icons/paths.ts";

const root = fileURLToPath(new URL("..", import.meta.url));
const INK = "#0b0c0a";
const LIME = "#c6ff1a";
const WHITE = "#ffffff";
const HEADING = { font: "Unbounded", weight: 700, spacing: "-.03em" };
const BODY = { font: "Onest", weight: 700, spacing: "0" };
// A sent file is never redrawn, a change of the look needs a new version
const VERSION = 3;
// The picture is transparent and only outlined in the colour of its band, so no box shows when a client changes the band
const on = (color, outline) => ({ color, outline });
// Dark text on a lime brush stroke is readable on a white, black and recoloured band
const MARKED = { ...on(INK, LIME), marked: true };
const TEXTS = {
  "n-rozpis": { text: "Co se do ceny počítá", size: 22, ...HEADING, ...MARKED },
  "n-vyber": { text: "Co si vybral", size: 22, ...HEADING, ...MARKED },
  "n-dal": { text: "Co bude dál", size: 22, ...HEADING, ...MARKED },
  "n-spocitejte": { text: "Mezitím si spočítejte cenu.", size: 22, ...HEADING, ...MARKED },
  "b-upresnit": { text: "Upřesnit zadání", size: 17, ...BODY, ...on(INK, LIME) },
  "b-spocitat": { text: "Spočítat cenu", size: 17, ...BODY, ...on(INK, LIME) },
  "b-projekty": { text: "Moje projekty", size: 17, ...BODY, ...on(INK, LIME) },
  "b-odpovedet": { text: "Odpovědět zákazníkovi", size: 17, ...BODY, ...on(INK, LIME) },
  "b-zavolat": { text: "Zavolat", size: 17, ...BODY, ...on(INK, LIME) },
  "b-web": { text: "bobcermak.cz", size: 15, ...BODY, ...on(INK, LIME) },
  "b-sipka": { text: "→", icon: "arrow", ...on(INK, LIME) },
  "k-zadani": { text: "Zadání", size: 17, ...BODY, ...on(WHITE, INK) },
  "k-navrh": { text: "Návrh", size: 17, ...BODY, ...on(WHITE, INK) },
  "k-vyvoj": { text: "Vývoj", size: 17, ...BODY, ...on(WHITE, INK) },
  "k-upravy": { text: "Úpravy", size: 17, ...BODY, ...on(WHITE, INK) },
  "k-spusteni": { text: "Spuštění", size: 17, ...BODY, ...on(WHITE, INK) },
};
for (let step = 1; step <= 5; step += 1) TEXTS[`c-${step}`] = { text: String(step), size: 30, ...HEADING, ...on(LIME, INK) };
// Amounts are put together from single characters, so any price has our font
const GLYPHS = [..."0123456789"].map((digit) => [digit, digit]).concat([["kc", "Kč"], ["od", "od"], ["a", "a"], ["mesicne", "měsíčně"]]);
for (const [name, colors] of [["l", on(INK, LIME)], ["t", on(LIME, INK)]]) {
  for (const [key, text] of GLYPHS) TEXTS[`p-${name}-${key}`] = { text, size: 56, ...HEADING, spacing: "-.05em", ...colors, tight: true };
}
const span = ([name, { text, size, font, weight, spacing, color, outline, tight, marked }]) =>
  `<span id="${name}" style="position:absolute;left:0;top:0;visibility:hidden;box-sizing:border-box;white-space:nowrap;` +
  `padding:${marked ? "3px 11px" : tight ? "0 3px 0 1px" : "2px"};font:${weight} ${size}px/1.2 ${font};letter-spacing:${spacing};color:${color};` +
  `-webkit-text-stroke:3px ${outline};paint-order:stroke fill"${marked ? " data-marked" : ""}>${text}</span>`;
const ICON_BOX = 26;
const ICON_SIZE = 23;
const drawing = ([name, { icon, color, outline }]) =>
  `<span id="${name}" data-icon style="position:absolute;left:0;top:0;visibility:hidden;width:${ICON_BOX}px;height:${ICON_BOX}px">` +
  `<svg viewBox="0 0 24 24" width="${ICON_SIZE}" height="${ICON_SIZE}" fill="none" stroke-linecap="round" stroke-linejoin="round" style="display:block;overflow:visible;margin:${(ICON_BOX - ICON_SIZE) / 2}px">` +
  `<path d="${ICON_PATHS[icon]}" stroke="${outline}" stroke-width="5"/><path d="${ICON_PATHS[icon]}" stroke="${color}" stroke-width="2.4"/></svg></span>`;
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({ deviceScaleFactor: 2 });
  await page.setContent(
    '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Unbounded:wght@700&family=Onest:wght@700&display=swap">' +
      `<body style="margin:0;background:transparent">${Object.entries(TEXTS).map((entry) => (entry[1].icon ? drawing(entry) : span(entry))).join("")}`,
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
      if (id.startsWith("b-") && !("icon" in item.dataset)) {
        const { font, lineHeight } = getComputedStyle(item);
        const canvas = document.createElement("canvas").getContext("2d");
        canvas.font = font;
        const { fontBoundingBoxAscent: up, fontBoundingBoxDescent: down } = canvas.measureText("H");
        const shape = canvas.measureText("H");
        const offset = up - down - shape.actualBoundingBoxAscent + shape.actualBoundingBoxDescent;
        item.style[offset > 0 ? "paddingBottom" : "paddingTop"] = `${2 + Math.abs(offset)}px`;
        item.style.lineHeight = lineHeight;
      }
      const box = item.getBoundingClientRect();
      item.style.width = `${Math.ceil(box.width)}px`;
      item.style.height = `${Math.ceil(box.height)}px`;
      if ("marked" in item.dataset) {
        const [w, h] = [Math.ceil(box.width), Math.ceil(box.height)];
        const stroke = h * 0.88;
        const path = `M${stroke / 2} ${h * 0.55}Q${w / 2} ${h * 0.45} ${w - stroke / 2} ${h * 0.52}`;
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><path d="${path}" fill="none" stroke="#c6ff1a" stroke-width="${stroke}" stroke-linecap="round"/></svg>`;
        item.style.background = `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
      }
      return [Math.ceil(box.width), Math.ceil(box.height)];
    }, name);
    sizes[name] = { text, width, height };
    const file = `${root}public/email/${name}-${VERSION}.png`;
    // A sent e-mail may still use the file, a changed text needs a new name
    if (existsSync(file)) continue;
    await page.screenshot({ path: file, clip: { x: 0, y: 0, width, height }, omitBackground: true });
    console.info(`${name}.png ${width}×${height}`);
  }
  const rows = Object.entries(sizes).map(([name, { text, width, height }]) => `  "${name}": { text: ${JSON.stringify(text)}, width: ${width}, height: ${height} },`);
  writeFileSync(`${root}components/emails/mail/textImages.ts`, `// Written by scripts/draw-email-texts.mjs\nexport const TEXT_VERSION = ${VERSION};\nexport const TEXT_IMAGES = {\n${rows.join("\n")}\n};\nexport type TextImageName = keyof typeof TEXT_IMAGES;`);
} finally {
  await browser.close();
}