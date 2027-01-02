export const PRICING_VERSION = "2026-12";
export type BaseId = "start" | "byznys" | "app" | "none";
export type CareId = "none" | "pece" | "obsah";
export type PaymentId = "once" | "subscription";
export type ItemGroup = "module" | "extra" | "design" | "service";
export type PriceItem = { id: string; label: string; price: number; group: ItemGroup; from?: boolean; quote?: boolean };

export const BASES = {
  start: { label: "START", price: 9900, from: false, subscription: 990, maxPages: 3 },
  byznys: { label: "BYZNYS", price: 29900, from: false, subscription: 1990, maxPages: 12 },
  app: { label: "Mobilní aplikace na míru", price: 89000, from: true, subscription: 0, maxPages: 0 },
};
export const CORE = { id: "core", label: "Základ systému", price: 7900 };
export const PRICE_ITEMS: PriceItem[] = [
  { id: "res-services", label: "Online rezervace termínů", price: 14900, group: "module" },
  { id: "res-accommodation", label: "Rezervace ubytování", price: 24900, group: "module" },
  { id: "vouchers", label: "Dárkové vouchery online", price: 19900, group: "module" },
  { id: "eshop", label: "E-shop do 50 produktů", price: 24900, group: "module" },
  { id: "payments", label: "Platební brána", price: 7900, group: "module" },
  { id: "inquiry", label: "Přehled poptávek", price: 7900, group: "module" },
  { id: "configurator", label: "Kalkulačka ceny pro zákazníky", price: 12900, group: "module" },
  { id: "accounts", label: "Zákaznický účet", price: 12900, group: "module" },
  { id: "lang", label: "Další jazyk", price: 5900, group: "extra" },
  { id: "blog", label: "Blog nebo aktuality", price: 5900, group: "extra" },
  { id: "menu", label: "Denní menu a jídelní lístek", price: 5900, group: "extra" },
  { id: "newsletter", label: "Newsletter", price: 4900, group: "extra" },
  { id: "ai", label: "AI chatbot", price: 12900, group: "extra" },
  { id: "local-seo", label: "Lokální SEO", price: 6900, group: "extra" },
  { id: "reviews", label: "Automat na recenze", price: 4900, group: "extra" },
  { id: "assistant", label: "Asistent na míru", price: 0, group: "extra", quote: true },
  { id: "logo", label: "Logo", price: 6900, group: "design" },
  { id: "brand", label: "Celá značka", price: 12900, group: "design" },
  { id: "cards", label: "Vizitky", price: 1490, group: "design" },
  { id: "voucher-design", label: "Vzhled dárkového voucheru", price: 2490, group: "design" },
  { id: "flyer", label: "Leták nebo plakát", price: 2490, group: "design" },
  { id: "print-menu", label: "Tištěné menu nebo ceník", price: 3900, group: "design" },
  { id: "qr-stand", label: "QR stojánek", price: 990, group: "design" },
  { id: "social", label: "6 šablon na sítě", price: 3900, group: "design" },
  { id: "check-web", label: "Kontrola webu", price: 3900, group: "service" },
  { id: "check-system", label: "Kontrola systému", price: 6900, group: "service", from: true },
];
export const OPEN_FUNCTION: PriceItem = {
  id: "function-open",
  label: "Funkce podle domluvy",
  price: Math.min(...PRICE_ITEMS.filter(({ group }) => group === "module").map(({ price }) => price)),
  group: "module",
  from: true,
};
export const LANG_ID = "lang";
export const PAGES = { min: 1, included: 7, max: 12, fee8to11: 6000, fee12: 12000 };
export const LANGS_MAX = 5;
export const YEARLY = { web: 6000, system: 12000 };
export const CARE: Record<CareId, { label: string; monthly: number }> = {
  none: { label: "Jen roční správa", monthly: 0 },
  pece: { label: "PÉČE", monthly: 2490 },
  obsah: { label: "OBSAH", monthly: 4490 },
};
export const RUSH_PERCENT = 20;
export const RUSH_NOTE = `dodání do 3 týdnů, +${RUSH_PERCENT} % z ceny webu a funkcí`;
export const DISCOUNT_PERCENT = 5;
export const INCLUDED_WITH = { item: "payments", modules: ["vouchers", "eshop"] };
export const WHOLE_BRAND = { item: "brand", parts: ["logo", "cards", "social"] };
export type Deal = { id: string; label: string; items: string[]; price: number; industry: boolean };

export const DEALS: Deal[] = [
  { id: "ubytovani", label: "Balíček Ubytování", items: ["byznys", "core", "res-accommodation", "lang"], price: 62900, industry: true },
  { id: "restaurace", label: "Balíček Restaurace", items: ["byznys", "menu", "print-menu", "qr-stand"], price: 36900, industry: true },
  { id: "sluzby", label: "Balíček Služby", items: ["byznys", "core", "res-services", "reviews"], price: 52900, industry: true },
  { id: "seo-reviews", label: "SEO a recenze dohromady", items: ["local-seo", "reviews"], price: 9900, industry: false },
  { id: "launch-kit", label: "Launch kit", items: ["cards", "voucher-design", "qr-stand"], price: 3990, industry: false },
];