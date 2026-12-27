import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { assertLocal, testEnv } from "../support/env.mjs";

const env = testEnv("http://127.0.0.1:3101");
const SOURCES = ["app", "lib", "components", "contexts", "types", "netlify"];

describe("test environment", () => {
  it("accepts local addresses", () => {
    expect(() => assertLocal(env)).not.toThrow();
  });

  it.each(["SUPABASE_URL", "RESEND_BASE_URL"])("rejects a foreign or missing %s", (name) => {
    for (const value of ["https://abc.supabase.co", "https://api.resend.com", "http://localhost:3101", "http://127.0.0.1.example.com", "", undefined]) {
      expect(() => assertLocal({ ...env, [name]: value })).toThrow(name);
    }
  });

  it("overrides every variable the web reads", () => {
    const files = SOURCES.flatMap((dir) =>
      readdirSync(dir, { recursive: true, encoding: "utf8" })
        .filter((file) => /\.m?tsx?$/.test(file))
        .map((file) => `${dir}/${file}`)
    ).concat("next.config.ts");
    const read = files.flatMap((file) =>
      [...readFileSync(file, "utf8").matchAll(/process\.env\.([A-Z0-9_]+)/g)].map((match) => match[1])
    );
    expect(read.length).toBeGreaterThan(0);
    expect(read.filter((name) => name !== "NODE_ENV" && !(name in env))).toEqual([]);
  });
});