import { rmSync } from "node:fs";

// Removes answers of the fake server, so that the next local build does not reuse them
const cleanup = () => rmSync(".next/cache/fetch-cache", { recursive: true, force: true });

export default cleanup;