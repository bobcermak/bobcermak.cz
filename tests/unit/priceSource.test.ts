import { afterEach, describe, expect, it } from "vitest";
import { formatCzk } from "@/lib/calculator";
import { calculate } from "@/lib/pricing";
import { buildLlmsFull } from "@/lib/seo/markdown";
import { servicesSchema } from "@/lib/seo/structuredData";
import { BASES } from "@/types/pricing";

const original = BASES.byznys.price;
afterEach(() => {
  BASES.byznys.price = original;
});

describe("AC-005.1 one price source", () => {
  it("moves a changed price into the calculation, the structured data and the text for crawlers", () => {
    BASES.byznys.price = 31111;
    const offers = servicesSchema().itemListElement.map((offer) => ("price" in offer ? offer.price : null));
    expect(calculate({ base: "byznys", pages: 4, items: [], langs: 0, care: "none", payment: "once", rush: false }).oneTime).toBe(31111);
    expect(offers).toContain(31111);
    expect(offers).toContain(31111 + 15800);
    expect(buildLlmsFull()).toContain(`${formatCzk(31111)} Kč`);
  });
});