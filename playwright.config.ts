import { defineConfig } from "@playwright/test";
import { WEB_URL } from "./tests/support/ports.mjs";

export default defineConfig({
  testDir: "tests/e2e",
  globalTeardown: "./tests/e2e/cleanup.ts",
  workers: 1,
  retries: 0,
  use: {
    baseURL: WEB_URL,
    channel: "chrome",
    screenshot: "on",
    contextOptions: { reducedMotion: "reduce" },
  },
  projects: [
    { name: "mobil", use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } },
    { name: "desktop", use: { viewport: { width: 1440, height: 900 } } },
  ],
  webServer: {
    command: "node tests/e2e/serve.mjs",
    url: WEB_URL,
    reuseExistingServer: false,
    timeout: 300_000,
    stdout: "pipe",
  },
});