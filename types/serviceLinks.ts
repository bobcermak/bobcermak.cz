import { PRICE_HREF } from "./navigation";

export type ServiceLink = {
  slug: string;
  label: string;
  drawing: string;
};
const SERVICE_PAGES_READY: boolean = false;
export const SERVICE_LINKS: ServiceLink[] = [
  { slug: "weby", label: "Weby pro firmy", drawing: "M5 8H37V30H5ZM15 38H27M21 30V38M31 18H43V40H31Z" },
  { slug: "e-shopy", label: "E-shopy", drawing: "M4 7H10L16 29H37L42 13H12M16 29L13 35H38M20.5 42A2.5 2.5 0 1 0 15.5 42A2.5 2.5 0 1 0 20.5 42M37.5 42A2.5 2.5 0 1 0 32.5 42A2.5 2.5 0 1 0 37.5 42" },
  { slug: "systemy", label: "Systémy na míru", drawing: "M4 19H15V30H4ZM30 6H43V18H30ZM30 30H43V42H30ZM15 24H22M30 12H22V36H30" },
  { slug: "aplikace", label: "Mobilní aplikace", drawing: "M13 4H35V44H13ZM22 38H26" },
  { slug: "ai", label: "AI do firmy", drawing: "M19 12L23 24L35 28L23 32L19 44L15 32L3 28L15 24ZM37 4V16M31 10H43" },
  { slug: "ai-chatboti", label: "AI chatboti", drawing: "M5 8H43V34H22L12 43V34H5ZM16 21H16.1M24 21H24.1M32 21H32.1" },
  { slug: "zakaznicke-ucty", label: "Zákaznické účty", drawing: "M24 6A9 9 0 1 0 24.1 6M7 43C8 25 40 25 41 43" },
  { slug: "darkove-vouchery", label: "Dárkové vouchery", drawing: "M4 12H44V21A4 4 0 0 0 44 29V38H4V29A4 4 0 0 0 4 21ZM29 12V16M29 23V27M29 34V38" },
  { slug: "loga-a-znacky", label: "Loga a značky", drawing: "M8 40L11 29L32 8L40 16L19 37ZM27 13L35 21" },
  { slug: "grafika", label: "Grafika a tisk", drawing: "M13 18V5H35V18M13 34H5V18H43V34H35M13 28H35V43H13Z" },
  { slug: "kontrola", label: "Kontrola webu", drawing: "M21 6A15 15 0 1 0 21.1 6M32 32L43 43M14 21L20 27L29 15" },
  { slug: "sprava-a-pece", label: "Správa a péče", drawing: "M41 14A19 19 0 1 0 43 24M42 5V15H32M24 14V25L31 29" },
];
export const serviceHref = (slug: string) => (SERVICE_PAGES_READY ? `/sluzby/${slug}` : PRICE_HREF);