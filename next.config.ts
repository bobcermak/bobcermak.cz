import type { NextConfig } from "next";

const APP_ENVS: Record<string, string> = { production: "production", "branch-deploy": "test", "deploy-preview": "test" };

// Decides once, at build time, whether this is the live web; an unknown Netlify context stops the build
const buildEnv = () => {
  const appEnv = APP_ENVS[process.env.CONTEXT ?? ""];
  if (process.env.NETLIFY && !appEnv) throw new Error(`Unknown CONTEXT "${process.env.CONTEXT ?? ""}" on Netlify`);
  return appEnv ?? "test";
};

const nextConfig: NextConfig = {
  env: { APP_ENV: buildEnv() },
  images: {
    qualities: [75, 100],
  },
  experimental: {
    turbopackFileSystemCacheForBuild: false,
    inlineCss: true,
  },
};
export default nextConfig;