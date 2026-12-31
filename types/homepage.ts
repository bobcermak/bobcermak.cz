import type { NeedId } from "./needs";

export const SERVICES_LEAD = "Nejdřív zjistím, co má výsledek vašemu podniku přinést. Podle toho postavím web, systém, AI nebo aplikaci a zůstanu u toho i po spuštění.";
export type Field = { slug: string; name: string; preview: string };
export const FIELDS: Field[] = [
  { slug: "weby", name: "Weby", preview: "bezecka-skola" },
  { slug: "systemy", name: "Systémy", preview: "admin-system" },
  { slug: "ai", name: "AI", preview: "chris" },
  { slug: "aplikace", name: "Aplikace", preview: "yumi" },
];
export type Figure = { value: string; label: string; sample?: boolean };
export const FIGURES: Figure[] = [
  { value: "15+", label: "spuštěných projektů" },
  { value: "5+", label: "let praxe", sample: true },
  { value: "24 h", label: "a máte ode mě odpověď" },
];
export type Plan = { id: string; name: string; text: string; need: NeedId; option: number };
export const PLANS: Plan[] = [
  { id: "zacinam", name: "Začínám", text: "Web do 3 stránek, na kterém vás lidé najdou a ozvou se vám. Obvykle hotový za 2 týdny.", need: "byt-videt", option: 0 },
  { id: "rostu", name: "Rostu", text: "Web do 7 stránek a administrace, kde si obsah měníte sami. Obvykle hotový za 4 týdny.", need: "byt-videt", option: 1 },
  { id: "zrychluji", name: "Zrychluji", text: "Web se systémem, který za vás hlídá poptávky, objednávky nebo platby. Hotový od 8 týdnů.", need: "system", option: 0 },
];
export const BENEFITS = ["Web i\u00a0data patří vám.", "Obsah můžete měnit sami.", "Jednáte s\u00a0jedním člověkem."];
export type Step = { name: string; mine: string; yours: string; drawing: string };
export const STEPS_LEAD = "Pět kroků. U každého víte, co dělám já a co potřebuju od vás.";
export const STEPS: Step[] = [
  {
    name: "Zadání",
    mine: "Zjistím, co má projekt přinést, a spočítám cenu.",
    yours: "Řeknete, co děláte a pro koho.",
    drawing: "M6 8H42V34H22L12 43V34H6ZM15 18H33M15 25H27",
  },
  {
    name: "Návrh",
    mine: "Připravím vzhled a texty k připomínkám.",
    yours: "Dodáte fotky a schválíte návrh.",
    drawing: "M8 40L11 29L32 8L40 16L19 37ZM27 13L35 21M11 29L19 37",
  },
  {
    name: "Vývoj",
    mine: "Postavím řešení a napojím, co k němu patří, třeba platby.",
    yours: "Zkoušíte rozpracovanou verzi.",
    drawing: "M5 8H43V40H5ZM5 16H43M18 23L12 28L18 33M30 23L36 28L30 33M26 21L22 35",
  },
  {
    name: "Spuštění",
    mine: "Spustím to naostro a ukážu vám, jak s tím pracovat.",
    yours: "Dáte poslední slovo.",
    drawing: "M12 44V6M12 8C22 2 28 14 40 8V28C28 34 22 22 12 28",
  },
  {
    name: "Péče",
    mine: "Hlídám provoz a aktualizace.",
    yours: "Napíšete, když je něco potřeba.",
    drawing: "M41 14A19 19 0 1 0 43 24M42 5V15H32M24 14V25L31 29",
  },
];
export const ABOUT_TEXTS = [
  "Stavím weby, systémy a aplikace a pomáhám firmám dostat se online tak, aby jim to vydělávalo. Vedle toho studuji průmyslovku. Když neprogramuji, sportuji.",
  "S projektem Lumio jsme vyhráli regionální kolo soutěže.",
];