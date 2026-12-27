import { spawnSync } from "node:child_process";
import { realpathSync } from "node:fs";
import { join } from "node:path";

const TOOLS = { vitest: "vitest/vitest.mjs", playwright: "@playwright/test/cli.js" };

// Windows accepts "f:" for "F:", but the test tools then load themselves twice and no test runs
const cwd = realpathSync.native(process.cwd());
const [tool, ...args] = process.argv.slice(2);
const result = spawnSync(process.execPath, [join(cwd, "node_modules", TOOLS[tool]), ...args], { cwd, stdio: "inherit" });
process.exit(result.status ?? 1);