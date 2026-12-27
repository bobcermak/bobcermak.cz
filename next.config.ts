import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [{ source: "/:path((?!_next/|api/|\\.netlify/|.*\\.[^/]+$).+)", destination: "/", permanent: false }];
  },
  images: {
    qualities: [75, 100],
  },
  experimental: {
    turbopackFileSystemCacheForBuild: false,
    inlineCss: true,
  },
};
export default nextConfig;