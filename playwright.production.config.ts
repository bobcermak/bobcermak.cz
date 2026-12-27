import { defineConfig } from "@playwright/test";
import main from "./playwright.config";

export default defineConfig({
  ...main,
  testDir: "tests/production",
  globalTeardown: "./tests/production/cleanup.ts",
  outputDir: "test-results/production",
  projects: [{ name: "production-build", use: { viewport: { width: 1440, height: 900 } } }],
  webServer: { ...[main.webServer!].flat()[0], env: { E2E_CONTEXT: "production" } },
});