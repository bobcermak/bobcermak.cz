import { yearsSince } from "@/lib/age";
import { formatCzk } from "@/lib/calculator";
import { systemFrom } from "@/lib/pricing";
import { ABOUT_BIRTH, ABOUT_STACK, aboutBio } from "@/types/about";
import { apis } from "@/types/apis";
import { CONTACT_EMAIL, CONTACT_PHONE, CONTACT_REACH, GITHUB_URL, LINKEDIN_URL } from "@/types/contact";
import { BASES, CARE, CORE, DEALS, PAGES, PRICE_ITEMS, RUSH_NOTE, YEARLY, type PriceItem } from "@/types/pricing";
import { PROJECT_GROUPS } from "@/types/projectCatalog";
import { services } from "@/types/services";
import { absoluteUrl, SITE_DESCRIPTION, SITE_NAME, SITE_NAME_LEGAL, SITE_ROUTES, SITE_TAGLINE } from "@/types/site";

const contactBlock = () => [
  `- E-mail: ${CONTACT_EMAIL}`,
  `- Telefon: ${CONTACT_PHONE}`,
  `- GitHub: ${GITHUB_URL}`,
  `- LinkedIn: ${LINKEDIN_URL}`,
  `- Působiště: ${CONTACT_REACH}`,
  "- Odpověď na poptávku: do 24 hodin",
];
export const buildLlmsIndex = (): string =>
  [
    `# ${SITE_NAME}`,
    "",
    `> ${SITE_DESCRIPTION}`,
    "",
    `${SITE_NAME} (plným jménem ${SITE_NAME_LEGAL}) je ${yearsSince(ABOUT_BIRTH)}letý full stack developer. ${SITE_TAGLINE}.`,
    "Web je v češtině a slouží jako portfolio a poptávkový kanál.",
    "",
    "## Stránky",
    "",
    ...SITE_ROUTES.map((route) => `- [${route.label}](${absoluteUrl(route.path)}): ${route.summary}`),
    "",
    "## Kompletní obsah",
    "",
    `- [Vše v jednom souboru](${absoluteUrl("/llms-full.txt")}): služby, ceník, projekty a kontakt v Markdownu.`,
    "",
    "## Kontakt",
    "",
    ...contactBlock(),
    "",
  ].join("\n");
const servicesSection = () => [
  "## Služby",
  "",
  ...services.flatMap((service) => [
    `### ${service.title}`,
    "",
    `- Technologie: ${service.tag}`,
    `- ${service.desc}`,
    "",
  ]),
];
const price = (value: number, from?: boolean) => `${from ? "od " : ""}${formatCzk(value)} Kč`;
const itemList = (group: PriceItem["group"]) =>
  PRICE_ITEMS.filter((item) => item.group === group).map(
    (item) => `- ${item.label}: ${item.quote ? "cena po hovoru" : price(item.price, item.from)}`
  );
const pricingSection = () => [
  "## Ceník (orientační)",
  "",
  "Ceny jsou orientační, konečná nabídka vzniká po domluvě. Bob není plátce DPH, daň se k cenám nepřičítá.",
  "",
  "### Weby a aplikace",
  "",
  `- ${BASES.start.label}: ${price(BASES.start.price)}, do ${BASES.start.maxPages} stránek`,
  `- ${BASES.byznys.label}: ${price(BASES.byznys.price)}, do ${PAGES.included} stránek a s administrací`,
  `- Web se systémem: ${price(systemFrom(), true)} (BYZNYS, základ systému a aspoň jedna funkce)`,
  `- ${BASES.app.label}: ${price(BASES.app.price, BASES.app.from)}`,
  `- 8 až 11 stránek: +${formatCzk(PAGES.fee8to11)} Kč, 12 a víc stránek: od +${formatCzk(PAGES.fee12)} Kč`,
  "",
  "### Funkce systému",
  "",
  `- ${CORE.label} (jednou s první funkcí): ${price(CORE.price)}`,
  ...itemList("module"),
  "",
  "### Doplňky",
  "",
  ...itemList("extra"),
  "",
  "### Grafika",
  "",
  ...itemList("design"),
  "",
  "### Kontrola",
  "",
  ...itemList("service"),
  "",
  "### Výhodné kombinace",
  "",
  ...DEALS.map((deal) => `- ${deal.label}: ${price(deal.price)}`),
  "",
  "### Provoz a podmínky",
  "",
  `- Roční správa webu: ${price(YEARLY.web)}, u webu se systémem ${price(YEARLY.system)}, platí se zvlášť`,
  `- Měsíční plány: ${CARE.pece.label} ${price(CARE.pece.monthly)}, ${CARE.obsah.label} ${price(CARE.obsah.monthly)}`,
  `- Předplatné: ${BASES.start.label} ${price(BASES.start.subscription)} měsíčně, ${BASES.byznys.label} ${price(BASES.byznys.subscription)} měsíčně`,
  `- Spěch: ${RUSH_NOTE}`,
  "",
];
const projectsSection = () => [
  "## Projekty",
  "",
  ...PROJECT_GROUPS.flatMap((group) => [
    `### ${group.title}`,
    "",
    `${group.meta}.`,
    "",
    ...group.projects.flatMap((project) => {
      const meta = [project.status, project.year].filter(Boolean).join(", ");
      const links = [
        project.href ? `[web](${project.href})` : null,
        project.github ? `[GitHub](${project.github})` : null,
        ...(project.links ?? []).map((link) => `[${link.label ?? link.kind}](${link.href})`),
      ].filter(Boolean);
      return [
        `#### ${project.title}${meta ? ` (${meta})` : ""}`,
        "",
        project.desc,
        "",
        `- Typ: ${project.types.join(", ")}`,
        `- Kontext: ${project.context}`,
        `- Stack: ${project.stack.join(", ")}`,
        ...(links.length ? [`- Odkazy: ${links.join(", ")}`] : []),
        "",
      ];
    }),
  ]),
];
const apisSection = () => [
  "## Doporučená free API",
  "",
  "Služby, které Bob používá a doporučuje pro projekty s nulovým rozpočtem.",
  "",
  ...apis.map((api) => `- **${api.name}** (${api.cats.join(", ")}, ${api.free}): ${api.desc} ${api.url}`),
  "",
];
export const buildLlmsFull = (): string =>
  [
    `# ${SITE_NAME}: kompletní obsah`,
    "",
    `Plné jméno: ${SITE_NAME_LEGAL}.`,
    "",
    `> ${SITE_DESCRIPTION}`,
    "",
    "## O mně",
    "",
    aboutBio(yearsSince(ABOUT_BIRTH)),
    "",
    `Stack: ${ABOUT_STACK.join(", ")}.`,
    "",
    ...servicesSection(),
    ...pricingSection(),
    ...projectsSection(),
    ...apisSection(),
    "## Kontakt",
    "",
    ...contactBlock(),
    "",
  ].join("\n");