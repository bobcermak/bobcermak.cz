import { CALCULATOR_SECTION_ID } from "@/lib/calculator";
import { ABOUT_SECTION_ID } from "./about";
import { CONTACT_SECTION_ID } from "./contact";

export type NavigationLink = {
  href: string;
  label: string;
  inHeader: boolean;
};
export const UNFINISHED_PAGES = ["/cenik", "/lupa", "/vouchery"];
const ALL_LINKS: NavigationLink[] = [
  { href: "/projekty", label: "Projekty", inHeader: true },
  { href: "/cenik", label: "Ceník", inHeader: true },
  { href: "/lupa", label: "Lupa na web", inHeader: true },
  { href: "/vouchery", label: "Vouchery", inHeader: false },
  { href: `/#${ABOUT_SECTION_ID}`, label: "O mně", inHeader: false },
  { href: `/#${CONTACT_SECTION_ID}`, label: "Kontakt", inHeader: true },
];
export const MENU_LINKS = ALL_LINKS.filter((link) => !UNFINISHED_PAGES.includes(link.href));
export const HEADER_LINKS = MENU_LINKS.filter((link) => link.inHeader);
export const PRICE_HREF = `/#${CALCULATOR_SECTION_ID}`;
export const PRICE_LABEL = "Spočítat cenu";