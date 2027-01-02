import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";
import { BC_PATH } from "../types/brand.ts";

const file = fileURLToPath(new URL("../public/email/h-bob-hovor.png", import.meta.url));
if (existsSync(file)) throw new Error("Obrázek už existuje, odeslaný soubor se nepřepisuje. Změna potřebuje nové jméno.");
const PHONE = "M64 32L98 42L108 86L86 104C96 128 112 144 136 154L154 132L198 142L208 176C208 198 190 210 172 208C96 200 40 144 32 68C30 48 44 32 64 32Z";
const outlined = "color:#fff;-webkit-text-stroke:3px #0b0c0a;paint-order:stroke fill;font-family:Unbounded;font-weight:700;letter-spacing:-.03em;position:absolute;white-space:nowrap";
const line = (d, width) => `<path d="${d}" stroke="#0b0c0a" stroke-width="${width + 2}"/><path d="${d}" stroke="#c6ff1a" stroke-width="${width}"/>`;
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({ viewport: { width: 600, height: 240 }, deviceScaleFactor: 2 });
  await page.setContent(
    '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Unbounded:wght@600;700&display=swap"><body style="margin:0;background:transparent">' +
      `<svg viewBox="2 7 96 90" width="38" height="36" fill="none" stroke-linecap="round" stroke-linejoin="round" style="position:absolute;left:36px;top:26px"><path d="${BC_PATH}" stroke="#0b0c0a" stroke-width="17"/><path d="${BC_PATH}" stroke="#fff" stroke-width="14"/></svg>` +
      `<div style="${outlined};left:84px;top:27px;font-size:17px">Bob Čermák</div><div style="${outlined};left:84px;top:47px;font-size:11px">Studio</div>` +
      `<div style="${outlined};left:36px;top:117px;font-size:48px;line-height:52px">Někdo<br>chce hovor.</div>` +
      `<svg viewBox="0 0 240 240" width="172" height="172" fill="none" stroke-linecap="round" stroke-linejoin="round" style="position:absolute;left:404px;top:34px;overflow:visible">${line(PHONE, 16)}${line("M150 40C176 46 194 64 200 90M158 8C196 16 224 44 232 82", 12)}</svg>`,
    { waitUntil: "networkidle" }
  );
  const loaded = await page.evaluate(async () => (await document.fonts.load("700 20px Unbounded", "ČřkN")).length > 0);
  if (!loaded) throw new Error("Písmo se nenačetlo.");
  await page.screenshot({ path: file, omitBackground: true });
} finally {
  await browser.close();
}