export const CONSENT_STORAGE_KEY = "bc-consent-v1";
export const CONSENT_DELAY_MS = 900;
export type ConsentDecision = "granted" | "denied";
export type ConsentState = {
  analytics: ConsentDecision;
  decidedAt: string;
};
export type ConsentValue = {
  state: ConsentState | null;
  accept: () => void;
  reject: () => void;
  reopen: () => void;
};
export const CONSENT_TEXTS = {
  title: "Cookies",
  question: "Můžu měřit, jak se tu lidem prochází?",
  lead: "Pomáhá mi to web zlepšovat. Jméno ani e-mail se neukládá a data nikomu neprodávám.",
  necessary: "vaše volba v téhle liště, nalezená sleva a ochrana formulářů. Vždy zapnuté.",
  analytics: "Microsoft Clarity, kam lidé klikají a kde se zaseknou. Jen se souhlasem.",
  all: "Všechno o cookies",
  accept: "Ano, můžete",
  reject: "Ne, jen nezbytné",
  more: "Co se ukládá",
  less: "Skrýt podrobnosti",
  accepted: "Díky, měření je zapnuté.",
  rejected: "Dobře, nic neměřím.",
} as const;