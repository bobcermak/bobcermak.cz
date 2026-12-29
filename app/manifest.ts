import type { MetadataRoute } from "next";
import { BRAND_NAME, BRAND_SUFFIX } from "@/types/brand";
import { SITE_DESCRIPTION, SITE_LANG } from "@/types/site";

const manifest = (): MetadataRoute.Manifest => ({
  name: `${BRAND_NAME} ${BRAND_SUFFIX}`,
  short_name: BRAND_NAME,
  description: SITE_DESCRIPTION,
  lang: SITE_LANG,
  start_url: "/",
  display: "browser",
  background_color: "#ffffff",
  theme_color: "#ffffff",
  icons: [
    { src: "/images/brand/icon-192.png", sizes: "192x192", type: "image/png" },
    { src: "/images/brand/icon-512.png", sizes: "512x512", type: "image/png" },
    { src: "/images/brand/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
  ],
});
export default manifest;