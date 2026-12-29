import { existsSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";

const root = fileURLToPath(new URL("..", import.meta.url));
const envFile = `${root}.env.local`;
if (existsSync(envFile)) process.loadEnvFile(envFile);
if (process.env.APP_ENV === "production") throw new Error("Zkušební e-maily se z živého prostředí neposílají.");
if (!process.env.RESEND_API_KEY || !process.env.LEAD_TO_EMAIL) throw new Error("Chybí RESEND_API_KEY nebo LEAD_TO_EMAIL.");
// Until the new web is live the pictures come from the redesign branch on GitHub
process.env.EMAIL_ASSETS_URL ||= "https://raw.githubusercontent.com/bobcermak/bobcermak.cz/redesign/public/email";
const files = readdirSync(`${root}public/email`);
const found = await Promise.all(files.map(async (file) => (await fetch(`${process.env.EMAIL_ASSETS_URL}/${file}`)).ok));
const missing = files.filter((_, index) => !found[index]);
if (missing.length) throw new Error(`Na ${process.env.EMAIL_ASSETS_URL} chybí ${missing.length} z ${files.length} obrázků, nic se neposlalo. Nejdřív nahraj větev redesign na GitHub. Chybí: ${missing.join(", ")}`);
const server = await createServer({
  configFile: false,
  root,
  appType: "custom",
  logLevel: "error",
  server: { middlewareMode: true, hmr: false, watch: null },
  resolve: { alias: { "@": root } },
  oxc: { jsx: { runtime: "automatic" } },
});
try {
  const { sendTrialEmails } = await server.ssrLoadModule("/scripts/trialEmails.tsx");
  await sendTrialEmails();
} finally {
  await server.close();
}