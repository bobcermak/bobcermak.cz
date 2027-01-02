import type { BaseId } from "./pricing";

export type NeedId = "byt-videt" | "system" | "prodavat" | "aplikace" | "znacka" | "zlepsit-web" | "ai" | "kontrola";
export type NeedOption = {
  name: string;
  text: string;
  base?: BaseId;
  items?: string[];
  system?: boolean;
  note?: string;
};
export type Need = {
  id: NeedId;
  name: string;
  text: string;
  options: NeedOption[];
  yearly?: "web" | "system";
  note?: string;
  action?: string;
  example: { project: string; voucher?: boolean };
};
export const NEEDS: Need[] = [
  {
    id: "byt-videt",
    name: "Chci být vidět",
    text: "Web, který vás představí a přivede poptávky.",
    options: [
      { name: "START", text: "Do 3 stránek, formulář, mapa a profil na Googlu", base: "start" },
      { name: "BYZNYS", text: "Do 7 stránek a administrace, kde si obsah měníte sami", base: "byznys" },
    ],
    yearly: "web",
    example: { project: "3k-productions" },
  },
  {
    id: "system",
    name: "Chci systém",
    text: "Web napojený na systém, který za vás udělá opakovanou práci.",
    options: [
      { name: "Web se systémem", text: "Stránky, administrace a funkce podle toho, co potřebujete", base: "byznys", system: true },
      { name: "Víc funkcí dohromady", text: "Objednávky, poptávky, platby nebo zákaznické účty na jednom místě", note: "Podle rozsahu" },
    ],
    yearly: "system",
    example: { project: "admin-system" },
  },
  {
    id: "prodavat",
    name: "Chci prodávat",
    text: "Web, na kterém zákazník rovnou zaplatí.",
    options: [
      { name: "Vouchery", text: "Nákup, platba a voucher v PDF s kódem", base: "byznys", items: ["vouchers"] },
      { name: "E-shop", text: "Do 50 produktů, platební brána v ceně", base: "byznys", items: ["eshop"] },
    ],
    yearly: "system",
    example: { project: "carelectronic" },
  },
  {
    id: "aplikace",
    name: "Chci aplikaci",
    text: "Mobilní aplikace pro iOS a Android.",
    options: [{ name: "Aplikace na míru", text: "Přesnou cenu řeknu po hovoru", base: "app" }],
    note: "Roční správa podle rozsahu aplikace",
    example: { project: "yumi" },
  },
  {
    id: "znacka",
    name: "Chci značku",
    text: "Logo a grafika, podle kterých vás lidé poznají.",
    options: [
      { name: "Logo", text: "Nové, nebo předělané", items: ["logo"] },
      { name: "Celá značka", text: "Logo, krátký manuál, vizitky a šablony na sítě", items: ["brand"] },
    ],
    note: "Bez ročních poplatků",
    example: { project: "carelectronic", voucher: true },
  },
  {
    id: "zlepsit-web",
    name: "Chci zlepšit web",
    text: "Pro weby, které už běží, ale nepřivádějí tolik zákazníků, kolik by mohly.",
    options: [
      { name: "Automat na recenze", text: "Po zakázce sám požádá zákazníka o recenzi na Googlu", items: ["reviews"] },
      { name: "Lokální SEO", text: "Aby vás našli lidé ve vašem okolí", items: ["local-seo"] },
    ],
    note: "Platí se jednou",
    example: { project: "bezecka-skola" },
  },
  {
    id: "ai",
    name: "Chci AI",
    text: "Chatbot nebo asistent, který za vás odpovídá a hledá ve vašich podkladech.",
    options: [
      { name: "Chatbot na web", text: "Odpovídá zákazníkům podle vašich textů, i v\u00a0noci", items: ["ai"] },
      { name: "Asistent na míru", text: "Pracuje s vašimi daty a systémy", items: ["assistant"], note: "Cenu řeknu po hovoru" },
    ],
    note: "Doplněk k webu, provoz AI platíte podle spotřeby",
    example: { project: "chris" },
  },
  {
    id: "kontrola",
    name: "Chci zkontrolovat web",
    text: "Projdu váš web nebo systém a sepíšu, co opravit a v jakém pořadí.",
    options: [
      { name: "Kontrola webu", text: "Rychlost, zobrazení na telefonu, texty, formuláře a jak vás vidí Google", items: ["check-web"] },
      { name: "Kontrola systému", text: "Co zdržuje, co se dělá ručně, co jde propojit a jestli je v pořádku zabezpečení a zálohy", items: ["check-system"] },
    ],
    note: "Platí se jednou, z ceny opravy ji odečtu",
    action: "Chci kontrolu",
    example: { project: "carelectronic" },
  },
];