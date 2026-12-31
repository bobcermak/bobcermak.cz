import { existsSync, readFileSync } from "node:fs";
import type { ReactElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import CaseStudySection from "@/components/layout/home/CaseStudySection";
import FiguresRow from "@/components/layout/home/FiguresRow";
import PricesSection from "@/components/layout/home/PricesSection";
import ProjectsSection from "@/components/layout/home/ProjectsSection";
import QuestionsSection from "@/components/layout/home/QuestionsSection";
import ReviewCard from "@/components/layout/home/ReviewCard";
import { calculatorHref, needFrom, optionText, yearlyText } from "@/lib/needs";
import { cleanAddress } from "@/lib/webCheck";
import { CASE_STUDY } from "@/types/caseStudy";
import { FIELDS, FIGURES, PLANS, STEPS } from "@/types/homepage";
import { NEEDS } from "@/types/needs";
import { PRICE_ITEMS } from "@/types/pricing";
import { SHOWCASE, VOUCHER_POST } from "@/types/projects";
import { QUESTIONS } from "@/types/questions";
import { REVIEWS, type Review } from "@/types/reviews";

const plain = (text = "") => text.replaceAll("\u00a0", " ");
const renderFor = (environment: string, element: ReactElement) => {
  vi.stubEnv("APP_ENV", environment);
  return plain(renderToStaticMarkup(element));
};
const REVIEW: Review = { after: "carelectronic", quote: "Věta klienta.", name: "Jan Novák", company: "Firma" };

afterEach(() => vi.unstubAllEnvs());

describe("AC-004.2 AC-004.6 sample data", () => {
  it("is marked in the code outside the live web, without a visible label", () => {
    const html = renderFor("test", <><FiguresRow/><ProjectsSection/><CaseStudySection/></>);
    expect(html).toContain("let praxe");
    expect(html).toContain(REVIEWS[0].quote);
    expect(html).toContain(CASE_STUDY.review.quote);
    expect(html.match(/data-sample/g)?.length).toBeGreaterThanOrEqual(3);
    expect(html).not.toMatch(/ukázka/i);
  });

  it("is not on the live web, not even the heading of its section", () => {
    const html = renderFor("production", <><FiguresRow/><ProjectsSection/><CaseStudySection/></>);
    expect(html).toContain("spuštěných projektů");
    expect(html).toContain("DPF Renovace");
    expect(html).not.toContain("data-sample");
    expect(html).not.toContain("[DOPLNIT]");
    expect(html).not.toContain("let praxe");
    expect(html).not.toContain(REVIEWS[0].quote);
    expect(html).not.toContain(CASE_STUDY.highlight);
  });

  it("marks every record that still waits for something", () => {
    [...REVIEWS, CASE_STUDY, CASE_STUDY.review].forEach((record) => {
      if (JSON.stringify(record).includes("[DOPLNIT]")) expect(record.sample).toBe(true);
    });
  });
});

describe("AC-014.1 AC-014.2 reviews", () => {
  it("have no play button without a video", () => {
    const html = renderToStaticMarkup(<ReviewCard review={REVIEW}/>);
    expect(html).toContain("Jan Novák");
    expect(html).not.toMatch(/<button|<video|data-sample/);
  });

  it("offer the video but do not load it before the click", () => {
    const html = renderToStaticMarkup(<ReviewCard review={{ ...REVIEW, video: "/videos/klient.mp4" }}/>);
    expect(html).toContain("Přehrát video");
    expect(html).not.toMatch(/<video|<source|preload/);
  });
});

describe("prices on the homepage", () => {
  it("come from the price list", () => {
    expect(NEEDS.map((need) => plain(needFrom(need)))).toEqual([
      "od 9 900 Kč", "od 45 700 Kč", "od 57 700 Kč", "od 89 000 Kč", "od 6 900 Kč", "od 4 900 Kč", "od 12 900 Kč", "od 3 900 Kč",
    ]);
    expect(NEEDS.flatMap((need) => need.options.map((option) => plain(optionText(option))))).toEqual([
      "9 900 Kč", "29 900 Kč", "od 45 700 Kč", "Podle rozsahu", "57 700 Kč", "62 700 Kč", "od 89 000 Kč", "6 900 Kč", "12 900 Kč",
      "4 900 Kč", "6 900 Kč", "12 900 Kč", "Cenu řeknu po hovoru", "3 900 Kč", "od 6 900 Kč",
    ]);
    expect(plain(yearlyText(NEEDS[0]))).toBe("Roční správa od 6 000 Kč, platí se zvlášť");
    expect(plain(yearlyText(NEEDS[1]))).toBe("Roční správa 12 000 Kč, platí se zvlášť");
  });

  it("are never written by hand", () => {
    ["needs", "homepage", "questions", "caseStudy", "reviews", "projects"].forEach((name) =>
      expect(readFileSync(`types/${name}.ts`, "utf8")).not.toMatch(/\d[ \u00a0_]?\d{3}\s*(Kč|\\u00a0Kč)/)
    );
  });

  it("lead to the calculator with ids it will know", () => {
    const known = ["start", "byznys", "app", ...PRICE_ITEMS.map(({ id }) => id)];
    NEEDS.forEach((need) => {
      const url = new URL(calculatorHref(need), "https://example.com");
      expect(url.hash).toBe("#kalkulacka");
      expect(url.searchParams.get("chci")).toBe(need.id);
      (url.searchParams.get("polozky") ?? "").split(",").filter(Boolean).forEach((id) => expect(known).toContain(id));
    });
    expect(calculatorHref(NEEDS[2])).toBe("/?chci=prodavat&polozky=byznys,vouchers#kalkulacka");
    PLANS.forEach((plan) => expect(NEEDS.find(({ id }) => id === plan.need)?.options[plan.option]).toBeDefined());
  });

  it("and answers are in the page even when folded", () => {
    const html = renderFor("production", <><PricesSection/><QuestionsSection/></>);
    QUESTIONS.forEach(({ answer }) => expect(html).toContain(plain(answer)));
    NEEDS.forEach((need) => expect(html).toContain(plain(optionText(need.options[0]))));
  });
});

describe("homepage data", () => {
  it("has a picture for every project", () => {
    [...SHOWCASE.map(({ picture }) => picture), VOUCHER_POST].forEach(({ src }) => expect(existsSync(`public${src}`), src).toBe(true));
    FIELDS.forEach(({ preview }) => expect(SHOWCASE.some(({ slug }) => slug === preview)).toBe(true));
  });

  it("uses short hyphens only", () => {
    expect(JSON.stringify([NEEDS, FIGURES, PLANS, STEPS, QUESTIONS, REVIEWS, CASE_STUDY, SHOWCASE])).not.toMatch(/[–—]/);
  });
});

describe("address for the check of a web", () => {
  it.each([
    ["vasefirma.cz", "vasefirma.cz"],
    [" https://WWW.Firma.cz/kontakt?x=1#y ", "www.firma.cz"],
    ["háčky.cz", "háčky.cz"],
    ["firma", null],
    ["", null],
    ["moje firma.cz", null],
  ])("%s", (typed, clean) => expect(cleanAddress(typed)).toBe(clean));
});