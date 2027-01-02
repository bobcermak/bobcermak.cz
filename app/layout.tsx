import { Montserrat, Onest, Orbitron, Outfit, Unbounded } from "next/font/google";
import type { Metadata, Viewport } from "next";
import SiteSettingsProvider from "@/contexts/SiteSettingsProvider";
import ConsentProvider from "@/contexts/ConsentContext";
import Header from "@/components/layout/header/Header";
import Footer from "@/components/layout/footer/Footer";
import SmoothScroll from "@/components/layout/wrappers/SmoothScroll";
import PageFrame from "@/components/layout/frame/PageFrame";
import CookieBanner from "@/components/overlays/CookieBanner";
import PromoPopup from "@/components/overlays/PromoPopup";
import Toast from "@/components/overlays/Toast";
import CallHost from "@/components/layout/call/CallHost";
import Analytics from "@/components/analytics/Analytics";
import JsonLd from "@/components/seo/JsonLd";
import { INTRO_SCRIPT } from "@/lib/motion/intro";
import { SCROLLBAR_SCRIPT } from "@/lib/scrollbar";
import { FOLDS_SCRIPT } from "@/lib/folds";
import { appEnv } from "@/lib/env";
import { personSchema, websiteSchema } from "@/lib/seo/structuredData";
import { SITE_DESCRIPTION, SITE_LANG, SITE_LOCALE, SITE_NAME, SITE_NAME_LEGAL, SITE_TAGLINE, SITE_URL } from "@/types/site";
import "./globals.css";

const montserrat = Montserrat({
  subsets: ["latin", "latin-ext"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
  variable: "--font-montserrat-next",
});
const orbitron = Orbitron({
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
  preload: false,
  adjustFontFallback: false,
  variable: "--font-orbitron-next",
});
const outfit = Outfit({
  subsets: ["latin", "latin-ext"],
  weight: ["700"],
  display: "swap",
  preload: false,
  variable: "--font-outfit-next",
});
const unbounded = Unbounded({
  subsets: ["latin", "latin-ext"],
  weight: ["600"],
  display: "swap",
  variable: "--font-unbounded-next",
});
const onest = Onest({
  subsets: ["latin", "latin-ext"],
  display: "swap",
  variable: "--font-onest-next",
});
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} | ${SITE_TAGLINE}`,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  referrer: "strict-origin-when-cross-origin",
  keywords: [
    "Bob Čermák",
    "Bohuslav Čermák",
    "Bohuslav Cermak",
    "full stack developer",
    "freelance vývojář",
    "Next.js vývojář",
    "React Native",
    "Supabase",
    "tvorba webů Praha",
    "tvorba webů Liberec",
    "rezervační systém na míru",
    "mobilní aplikace na míru",
  ],
  authors: [{ name: SITE_NAME_LEGAL, url: SITE_URL }, { name: SITE_NAME, url: SITE_URL }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  alternates: { canonical: "/" },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  },
  openGraph: {
    type: "website",
    locale: SITE_LOCALE,
    url: SITE_URL,
    siteName: SITE_NAME,
    title: `${SITE_NAME} | Full stack developer`,
    description: SITE_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} | Full stack developer`,
    description: SITE_DESCRIPTION,
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "16x16 32x32 48x48", type: "image/x-icon" },
      { url: "/images/brand/icon-96.png", sizes: "96x96", type: "image/png" },
      { url: "/images/brand/icon.svg", type: "image/svg+xml" },
    ],
    apple: "/images/brand/apple-touch-icon.png",
  },
};
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#ffffff",
};
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <SiteSettingsProvider>
      <html lang={SITE_LANG} suppressHydrationWarning className={`${montserrat.variable} ${orbitron.variable} ${outfit.variable} ${unbounded.variable} ${onest.variable}`}>
        <head>
          <meta name="app-env" content={appEnv()}/>
          <script dangerouslySetInnerHTML={{ __html: FOLDS_SCRIPT }}/>
          <script dangerouslySetInnerHTML={{ __html: INTRO_SCRIPT }}/>
          <script dangerouslySetInnerHTML={{ __html: SCROLLBAR_SCRIPT }}/>
          <JsonLd data={personSchema()}/>
          <JsonLd data={websiteSchema()}/>
          <link rel="alternate" type="text/plain" href="/llms.txt" title="llms.txt"/>
        </head>
        <body className="font-montserrat">
          <ConsentProvider>
            <Header/>
            <main tabIndex={-1} className="outline-none">{children}</main>
            <Footer/>
            <SmoothScroll/>
            <PageFrame/>
            <PromoPopup/>
            <CookieBanner/>
            <Toast/>
            <CallHost/>
            <Analytics/>
          </ConsentProvider>
        </body>
      </html>
    </SiteSettingsProvider>
  );
}