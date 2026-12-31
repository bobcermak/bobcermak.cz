import { MISSING } from "./contact";
import { PROJECTS_HREF } from "./projects";
import type { Review } from "./reviews";

export type CaseStudy = {
  title: string;
  highlight: string;
  problem: string;
  solution: string;
  growth: number;
  growthNote: string;
  review: Review;
  storyHref: string;
  webHref: string;
  sample?: boolean;
};
export const CASE_STUDY: CaseStudy = {
  title: "Autoservis, který",
  highlight: "prodává online",
  problem: "Zastaralý web a malá návštěvnost.",
  solution: "Nový web s konfigurátorem výkonu, dárkovými vouchery s platbou a referencemi před a po.",
  growth: 2000,
  growthNote: `návštěvnost webu, za období ${MISSING}`,
  review: {
    after: "carelectronic",
    quote: "Sem přijde věta klienta o tom, co se po spuštění změnilo.",
    name: `Jméno klienta ${MISSING}`,
    company: "CarElectronic",
    sample: true,
  },
  storyHref: PROJECTS_HREF,
  webHref: "https://carelectronic.cz/",
  sample: true,
};