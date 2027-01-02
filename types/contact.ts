export const CONTACT_SECTION_ID = "kontakt";
export const OLD_CONTACT_SECTION_ID = "napis-mi";
export const MESSAGE_MAX = 2000;
export const CONTACT_EMAIL = "bob.cermak.dev@gmail.com";
export const CONTACT_PHONE = "+420 774 377 630";
export const CONTACT_REACH = "Celé Česko i online";
export const CONTACT_PHONE_HREF = `tel:${CONTACT_PHONE.replace(/\s/g, "")}`;
export const GITHUB_URL = "https://github.com/bobcermak";
export const LINKEDIN_URL = "https://www.linkedin.com/in/bob-%C4%8Derm%C3%A1k-0020ba376/";
export const MISSING = "[DOPLNIT]";
export const INSTAGRAM_URL: string = MISSING;
export type SocialNetwork = "linkedin" | "github" | "instagram";
export const SOCIAL_LINKS: { icon: SocialNetwork; label: string; href: string }[] = [
  { icon: "linkedin" as const, label: "LinkedIn", href: LINKEDIN_URL },
  { icon: "github" as const, label: "GitHub", href: GITHUB_URL },
  { icon: "instagram" as const, label: "Instagram", href: INSTAGRAM_URL },
].filter((link) => link.href !== MISSING);
export const QUESTION_EXAMPLES = [
  "Kolik by stál web pro autoservis se třemi pobočkami?",
  "Máme e-shop, ale z telefonu skoro nikdo nenakoupí. Čím to je?",
  "Poptávky nám chodí e-mailem i do zpráv. Jde to mít na jednom místě?",
  "Potřebujeme nové logo a k němu vizitky. Do kdy to jde stihnout?",
];
export const QUESTION_STARTERS = [
  { label: "Cena", text: "Kolik by stál " },
  { label: "Termín", text: "Potřebujeme to spustit do " },
  { label: "Mám starý web", text: "Náš současný web je na adrese " },
  { label: "Nevím, co potřebuji", text: "Podnikáme v oboru " },
];
export const CALL_STARTERS = [
  { label: "Nový web", text: "Nový web pro " },
  { label: "E-shop", text: "E-shop, kde budeme prodávat " },
  { label: "Systém", text: "Systém na " },
  { label: "Nevím, co potřebuji", text: "Podnikáme v oboru " },
];