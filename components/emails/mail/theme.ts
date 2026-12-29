export const INK = "#0b0c0a";
export const LIME = "#c6ff1a";
export const WHITE = "#ffffff";
export const SOFT = "#f2f4ee";
export const MUTED = "#565b4e";
export const PAGE = "#e4e7dd";
export const HEADING_FONT = "Unbounded,'Arial Black',Arial,Helvetica,sans-serif";
export const BODY_FONT = "Onest,-apple-system,'Segoe UI',Arial,Helvetica,sans-serif";
export const SITE_URL = "https://bobcermak.cz";
const DEFAULT_ASSETS = `${SITE_URL}/email`;
export const assetUrl = (file: string) => `${process.env.EMAIL_ASSETS_URL || DEFAULT_ASSETS}/${file}`;
// Encodes the address so nothing in it can add a hidden copy or a text to the new e-mail
export const mailtoHref = (email: string) => `mailto:${encodeURIComponent(email).replace("%40", "@")}`;
// Background attribute for clients that ignore the style, React types do not know it
export const bg = (color: string | undefined) => ({ bgcolor: color });
export const BREAK = { wordBreak: "break-word", overflowWrap: "anywhere" } as const;
export const SHARP = (radius: number) => `${radius}px ${radius}px ${radius}px 0`;
// Font size at which an amount longer than ten characters still fits on one line
export const amountSize = (amount: string, base: number) => Math.min(base, Math.floor((base * 10) / amount.length));
const DARK: [string, string][] = [
  [".bg", "background:#000000!important"],
  [".w", "background:#171913!important;color:#ffffff!important"],
  [".s", "background:#22251c!important;color:#ffffff!important"],
  [".ln", "border-color:#3a3e31!important"],
  [".tx", "color:#ffffff!important"],
  [".mu", "color:#b9bfae!important"],
  [".bk", `background:${LIME}!important`],
  [".inv", "filter:invert(1)!important"],
  [".bk a", `color:${INK}!important`],
];
export const headHtml = (title: string, mobileAmount: number) => {
  const escaped = title.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const dark = DARK.map(([selector, rule]) => `${selector}{${rule}}`).join("");
  return (
    '<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<meta name="format-detection" content="telephone=no,date=no,address=no,email=no"><meta name="color-scheme" content="light dark"><meta name="supported-color-schemes" content="light dark">' +
    `<title>${escaped}</title>` +
    "<style>@import url('https://fonts.googleapis.com/css2?family=Unbounded:wght@600;700&family=Onest:wght@400;600;700&display=swap');</style>" +
    "<style>:root{color-scheme:light dark;supported-color-schemes:light dark}body{margin:0;padding:0}" +
    "@media(max-width:620px){.c{width:100%!important}.p{padding-left:20px!important;padding-right:20px!important}" +
    `.h{font-size:${mobileAmount}px!important}.fc{font-size:13px!important}.out{padding:0!important}}` +
    "@media(max-width:380px){.fs{display:block!important;width:100%!important;text-align:left!important}.fw{padding-top:14px!important}}" +
    `@media(prefers-color-scheme:dark){${dark}}</style>` +
    "<!--[if mso]><style>p,a,td{font-family:Arial,Helvetica,sans-serif!important}</style><![endif]-->"
  );
};