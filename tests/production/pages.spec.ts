import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "@playwright/test";
import { CASE_STUDY } from "../../types/caseStudy";
import { FIGURES } from "../../types/homepage";
import { REVIEWS } from "../../types/reviews";

const PAGES = ".next/server/app";
const generated = () =>
  readdirSync(PAGES, { recursive: true, encoding: "utf8" }).filter((name) => /\.(html|rsc|body)$/.test(name)).map((name) => join(PAGES, name));
const SCRIPTS = ".next/static";
const scripts = () => readdirSync(SCRIPTS, { recursive: true, encoding: "utf8" }).filter((name) => name.endsWith(".js")).map((name) => join(SCRIPTS, name));
const sampleTexts = () => [
  ...FIGURES.filter(({ sample }) => sample).map(({ label }) => label),
  ...[...REVIEWS, CASE_STUDY.review].filter(({ sample }) => sample).flatMap(({ quote, name }) => [quote, name]),
  ...(CASE_STUDY.sample ? [CASE_STUDY.highlight, CASE_STUDY.problem, CASE_STUDY.solution, CASE_STUDY.growthNote] : []),
];

test("AC-004.2 AC-004.6 AC-014.2 no generated page of the live web has sample data", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator('meta[name="app-env"]')).toHaveAttribute("content", "production");
  const pages = generated();
  expect(pages.some((path) => path.endsWith("index.html"))).toBe(true);
  expect(pages.length).toBeGreaterThan(5);
  const texts = sampleTexts();
  expect(texts.length).toBeGreaterThan(0);
  for (const path of pages) {
    const content = readFileSync(path, "utf8");
    ["data-sample", "[DOPLNIT]", ...texts].forEach((text) => expect(content.includes(text), `${text} in ${path}`).toBe(false));
  }
  await expect(page.locator("[data-sample]")).toHaveCount(0);
  await expect(page.locator("main")).not.toContainText("+2 000 %");
});

test("AC-004.6 no downloaded script of the live web has sample data", async () => {
  const files = scripts();
  expect(files.length).toBeGreaterThan(5);
  const found = files.flatMap((path) => {
    const content = readFileSync(path, "utf8");
    return sampleTexts().filter((text) => content.includes(text)).map((text) => `${text} in ${path}`);
  });
  expect(found).toEqual([]);
});