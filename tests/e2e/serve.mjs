import { spawn } from "node:child_process";
import { rmSync } from "node:fs";
import { assertLocal, testEnv } from "../support/env.mjs";
import { startFakeServer } from "../support/fakeServer.mjs";
import { FAKE_URL, WEB_URL } from "../support/ports.mjs";

const fake = await startFakeServer(Number(new URL(FAKE_URL).port));
const env = { ...process.env, ...testEnv(fake.url), CONTEXT: process.env.E2E_CONTEXT ?? "" };
assertLocal(env);
rmSync(".next/cache/fetch-cache", { recursive: true, force: true });

// Runs a Next.js command without blocking the fake server, which the build reads from
const next = (...args) =>
  new Promise((resolve, reject) => {
    spawn(process.execPath, ["node_modules/next/dist/bin/next", ...args], { env, stdio: "inherit" })
      .once("error", reject)
      .once("exit", (code) => (code === 0 ? resolve() : reject(new Error(`next ${args[0]} ended with ${code}`))));
  });

await next("build");
await next("start", "-p", new URL(WEB_URL).port, "-H", "127.0.0.1");