import { describe, expect, it } from "vitest";
import { calculatePrice, pagesFee } from "@/lib/calculator";
import { calculatorExtras, projectTypes, YEARLY_PRICE } from "@/types/calculator";

const type = (id: string) => projectTypes.find((item) => item.id === id)!;
const extras = (...ids: string[]) => calculatorExtras.filter((item) => ids.includes(item.id));
const price = (id: string, pages: number, picked: string[] = [], rush = false) =>
  calculatePrice({ type: type(id), pages, extras: extras(...picked), rush });

describe("calculator", () => {
  it.each([[1, 0], [3, 0], [4, 5000], [7, 5000], [8, 11000], [12, 11000]])("charges %i pages %i Kč", (pages, fee) => {
    expect(pagesFee(pages)).toBe(fee);
  });

  it.each([["static", 5000], ["admin", 20000], ["system", 37000], ["app", 55000]])("starts %s at %i Kč", (id, base) => {
    expect(price(id, 1).oneTime).toBe(base);
  });

  it("adds every extra at its price", () => {
    expect(calculatorExtras.map((extra) => price("static", 1, [extra.id]).oneTime - 5000)).toEqual([4000, 8000, 12000, 4000, 3000, 3500]);
  });

  it("shows the range, the price before the discount and the saving", () => {
    const result = price("admin", 4);
    expect(result).toMatchObject({ oneTime: 25000, rangeLabel: "25 000 až 30 000 Kč", before: 36000, saved: 11000 });
  });

  it("adds 20 % for a rush job", () => {
    expect(price("system", 8, ["eshop"], true).oneTime).toBe(72000);
  });

  it("keeps the yearly care separate from the one time price", () => {
    expect(YEARLY_PRICE).toBe(5000);
    expect(price("static", 1).rows.at(-1)?.value).toBe("5 000 Kč/rok");
  });
});