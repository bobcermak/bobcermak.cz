import { afterEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import HeroSection from "@/components/layout/hero/HeroSection";
import { readSavedDiscount, saveDiscount } from "@/lib/discountStore";
import { DISCOUNT_STORAGE_KEY } from "@/types/discount";
import { SERVICE_LINKS, serviceHref } from "@/types/serviceLinks";

const DAY = 24 * 60 * 60 * 1000;
const codeFrom = (time: number) => `${time}.${"a".repeat(43)}`;
const memory = () => {
  const values = new Map<string, string>();
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => void values.set(key, value),
    removeItem: (key: string) => void values.delete(key),
  };
};

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("the discount under the glass", () => {
  it("is offered only when the server can sign it", () => {
    vi.stubEnv("DISCOUNT_SECRET", "test-discount-secret");
    const offered = renderToStaticMarkup(<HeroSection/>);
    expect(offered).toContain("Hledejte lupou");
    expect(offered).toContain("Vyzvednout skrytou slevu 5 %");
    vi.stubEnv("DISCOUNT_SECRET", "");
    const plain = renderToStaticMarkup(<HeroSection/>);
    expect(plain).not.toContain("Hledejte lupou");
    expect(plain).not.toMatch(/slev/i);
    expect(plain).toContain("Weby pro firmy");
  });
});

describe("the discount kept in the browser", () => {
  it("lasts 30 days and is then forgotten", () => {
    const storage = memory();
    vi.stubGlobal("localStorage", storage);
    const found = Date.now();
    saveDiscount(codeFrom(found));
    expect(readSavedDiscount(found + 30 * DAY)).toBe(codeFrom(found));
    expect(readSavedDiscount(found + 30 * DAY + 1)).toBeNull();
    expect(storage.getItem(DISCOUNT_STORAGE_KEY)).toBeNull();
  });

  it("ignores a value that is not a code", () => {
    const storage = memory();
    vi.stubGlobal("localStorage", storage);
    storage.setItem(DISCOUNT_STORAGE_KEY, "nonsense");
    expect(readSavedDiscount()).toBeNull();
  });

  it("holds at least until the page is closed when the storage is blocked", () => {
    const blocked = () => {
      throw new Error("blocked");
    };
    vi.stubGlobal("localStorage", { getItem: blocked, setItem: blocked, removeItem: blocked });
    const code = codeFrom(Date.now());
    saveDiscount(code);
    expect(readSavedDiscount()).toBe(code);
  });
});

describe("a full storage", () => {
  it("still remembers the code until the page is closed", () => {
    vi.stubGlobal("localStorage", {
      ...memory(),
      setItem: () => {
        throw new Error("quota");
      },
    });
    const code = codeFrom(Date.now());
    saveDiscount(code);
    expect(readSavedDiscount()).toBe(code);
  });
});

describe("the list of services", () => {
  it("has the 12 agreed addresses and leads to the calculator for now", () => {
    expect(SERVICE_LINKS.map(({ slug }) => slug)).toEqual([
      "weby", "e-shopy", "systemy", "aplikace", "ai", "ai-chatboti",
      "zakaznicke-ucty", "darkove-vouchery", "loga-a-znacky", "grafika", "kontrola", "sprava-a-pece",
    ]);
    SERVICE_LINKS.forEach(({ slug }) => expect(serviceHref(slug)).toBe("/#kalkulacka"));
  });
});