import { rmSync } from "node:fs";
import cleanup from "../e2e/cleanup";

// Makes the live build unusable for next start, which would otherwise write trial data to the live schema
const discardBuild = () => {
  cleanup();
  rmSync(".next/BUILD_ID", { force: true });
};

export default discardBuild;