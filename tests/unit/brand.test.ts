import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { createElement } from "react";
import { render } from "@react-email/components";
import { describe, expect, it } from "vitest";
import LeadCustomerEmail from "@/components/emails/LeadCustomerEmail";

const root = join(__dirname, "..", "..");
const sources = ["app", "components", "lib", "types"]
  .flatMap((dir) => readdirSync(join(root, dir), { recursive: true, encoding: "utf8" }).map((file) => join(dir, file)))
  .filter((file) => /\.(tsx?|css)$/.test(file))
  .map((file) => ({ file, text: readFileSync(join(root, file), "utf8") }));
const OLD_LOGO = [/>\s*bc\s*</, /fillText\("bc"/, /logo-?grid|logoGrid|logoDot/i, /favicon-(16x16|32x32)\.png|logo\.webp/, /accent-blue"[^\]]{0,80}accent-peach"[^\]]{0,80}accent-purple"[^\]]{0,80}ink"/];

describe("AC-008.1 old logo is gone", () => {
  it.each(OLD_LOGO)("no source matches %s", (pattern) => {
    expect(sources.filter(({ text }) => pattern.test(text)).map(({ file }) => file)).toEqual([]);
  });

  it("serves the new icons and drops the old files", () => {
    for (const file of ["icon.svg", "icon-96.png", "icon-192.png", "icon-512.png", "icon-maskable-512.png", "apple-touch-icon.png", ...["cerne", "bile", "limetkove"].flatMap((color) => [`znak-${color}.svg`, `logo-${color}.svg`])])
      expect(existsSync(join(root, "public/images/brand", file)), file).toBe(true);
    for (const file of ["favicon-16x16.png", "favicon-32x32.png", "apple-touch-icon.png", "logo.webp"])
      expect(existsSync(join(root, "public/images/assets", file)), file).toBe(false);
  });

  it("shows the new logo in the e-mail that still uses the old layout", async () => {
    const html = await render(createElement(LeadCustomerEmail, { name: "Jan", typeLabel: "Web", accent: "#000000", replyTo: "bob@example.com", result: { rangeLabel: "9 900 Kč", rows: [] } } as never));
    expect(html).toContain('/logo.png"');
  });
});
