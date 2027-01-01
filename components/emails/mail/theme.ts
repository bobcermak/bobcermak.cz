import { isProduction } from "@/lib/env";

// The brand black has a green tint that shows when a client lightens it, e-mails use a neutral one
export const INK = "#0a0a0a";
export const PANEL = "#1c1c1c";
export const LINE = "#3d3d3d";
export const LIME = "#c6ff1a";
export const WHITE = "#ffffff";
export const MUTED = "#bdbdbd";
export const HEADING_FONT = "Unbounded,'Google Sans',Arial,Helvetica,sans-serif";
export const BODY_FONT = "Onest,'Google Sans',Roboto,-apple-system,'Segoe UI',Arial,Helvetica,sans-serif";
export const SITE_URL = "https://bobcermak.cz";
const LIVE_ASSETS = `${SITE_URL}/email`;
const TEST_ASSETS = "https://raw.githubusercontent.com/bobcermak/bobcermak.cz/redesign/public/email";
export const assetUrl = (file: string) => `${process.env.EMAIL_ASSETS_URL || (isProduction() ? LIVE_ASSETS : TEST_ASSETS)}/${file}`;
// Encodes the address so nothing in it can add a hidden copy or a text to the new e-mail
export const mailtoHref = (email: string) => `mailto:${encodeURIComponent(email).replace("%40", "@")}`;
// Background attribute for clients that ignore the style, React types do not know it
export const bg = (color: string | undefined) => ({ bgcolor: color });
// Gmail repaints a plain colour in dark mode, a gradient of the same colour stays as it is
export const fill = (color: string) => ({ backgroundColor: color, backgroundImage: `linear-gradient(${color},${color})` });
export const BREAK = { wordBreak: "break-word", overflowWrap: "anywhere" } as const;
export const SHARP = (radius: number) => `${radius}px ${radius}px ${radius}px 0`;
export const headHtml = (title: string, mobileAmount: number) => {
  const escaped = title.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  return (
    '<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<meta name="format-detection" content="telephone=no,date=no,address=no,email=no"><meta name="color-scheme" content="light dark"><meta name="supported-color-schemes" content="light dark">' +
    `<title>${escaped}</title>` +
    "<style>@import url('https://fonts.googleapis.com/css2?family=Unbounded:wght@600;700&family=Onest:wght@400;600;700&display=swap');</style>" +
    "<style>:root{color-scheme:light dark;supported-color-schemes:light dark}body{margin:0;padding:0}" +
    "@media(max-width:620px){.c{width:100%!important}.p{padding-left:20px!important;padding-right:20px!important}" +
    `.h{font-size:${mobileAmount}px!important}.g{height:${Math.round((mobileAmount * 68) / 56)}px!important;width:auto!important}.fc{font-size:13px!important}.out{padding:0!important}}` +
    "@media(max-width:380px){.fs{display:block!important;width:100%!important;text-align:left!important}.fw{padding-top:14px!important}}" +
    // Gmail on iPhone inverts texts, the two blends turn them back, other clients do not match the selector
    "u + .body .bs{background:#000;mix-blend-mode:screen}u + .body .bd{background:#000;mix-blend-mode:difference}</style>" +
    "<!--[if mso]><style>p,a,td{font-family:Arial,Helvetica,sans-serif!important}</style><![endif]-->"
  );
};