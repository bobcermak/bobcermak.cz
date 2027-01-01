import { afterEach, expect, it, vi } from "vitest";
import { assetUrl } from "@/components/emails/mail/theme";

afterEach(() => vi.unstubAllEnvs());

it.each([
  ["production", "https://bobcermak.cz/email/logo.png"],
  ["", "https://raw.githubusercontent.com/bobcermak/bobcermak.cz/redesign/public/email/logo.png"],
])("e-mail pictures in the environment %j come from a place that has them", (env, url) => {
  vi.stubEnv("APP_ENV", env);
  vi.stubEnv("EMAIL_ASSETS_URL", "");
  expect(assetUrl("logo.png")).toBe(url);
});