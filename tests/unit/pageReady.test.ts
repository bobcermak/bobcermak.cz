import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const SCREENS = ["page.tsx", "not-found.tsx", "error.tsx"];
const MARKER = /<(PageReady|LegalPage|StatusPage)\b/;
const screens = readdirSync("app", { recursive: true, encoding: "utf8" }).filter((path) => SCREENS.includes(path.split(/[\\/]/).at(-1)!));

describe("AC-022.2 every page reports that it is drawn", () => {
  it.each(screens)("%s", (path) => {
    expect(readFileSync(join("app", path), "utf8")).toMatch(MARKER);
  });

  it.each(["components/layout/legal/LegalPage.tsx", "components/layout/status/StatusPage.tsx"])("%s", (path) => {
    expect(readFileSync(path, "utf8")).toContain("<PageReady/>");
  });
});