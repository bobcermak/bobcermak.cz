import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "tests/preview",
  globalSetup: "./tests/preview/guard.ts",
  outputDir: "test-results/preview",
  workers: 1,
  retries: 0,
  use: { baseURL: process.env.PREVIEW_URL, channel: "chrome", screenshot: "on", contextOptions: { reducedMotion: "reduce" } },
});