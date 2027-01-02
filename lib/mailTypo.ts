const KNOWN = "seznam.cz gmail.com email.cz centrum.cz post.cz volny.cz atlas.cz outlook.com outlook.cz hotmail.com icloud.com yahoo.com zoznam.sk azet.sk".split(" ");
const ALSO_REAL = "mail.com email.com ymail.com mail.cz posta.cz hotmail.cz yahoo.cz centrum.sk post.sk atlas.sk outlook.sk".split(" ");
const ONE_ENDING: Record<string, string> = { gmail: "gmail.com", seznam: "seznam.cz", icloud: "icloud.com" };
const START_LENGTH = 4;
const OFFERED = 3;
// Edits between two words, a swap of two neighbours counts as one
const distance = (a: string, b: string) => {
  const table = Array.from({ length: a.length + 1 }, (_, row) => [row]);
  for (let column = 0; column <= b.length; column++) table[0][column] = column;
  for (let row = 1; row <= a.length; row++) {
    for (let column = 1; column <= b.length; column++) {
      table[row][column] = Math.min(table[row - 1][column] + 1, table[row][column - 1] + 1, table[row - 1][column - 1] + (a[row - 1] === b[column - 1] ? 0 : 1));
      if (row > 1 && column > 1 && a[row - 1] === b[column - 2] && a[row - 2] === b[column - 1]) {
        table[row][column] = Math.min(table[row][column], table[row - 2][column - 2] + 1);
      }
    }
  }
  return table[a.length][b.length];
};
const fixDomain = (domain: string) => {
  if (KNOWN.includes(domain) || ALSO_REAL.includes(domain)) return domain;
  const sameName = KNOWN.find((item) => item.split(".")[0] === domain);
  if (sameName) return sameName;
  const [name, ending, ...rest] = domain.split(".");
  if (ending && !rest.length && Object.hasOwn(ONE_ENDING, name)) return ONE_ENDING[name];
  const begun = domain.length >= START_LENGTH && KNOWN.find((item) => item.startsWith(domain));
  if (begun) return begun;
  const [edits, closest] = KNOWN.map((item) => [distance(domain, item), item] as const).sort((a, b) => a[0] - b[0])[0];
  const near = edits === 1 || (edits === 2 && domain.length > 8 && domain.split(".").at(-1) === closest.split(".").at(-1) && domain[0] === closest[0]);
  return near ? closest : domain;
};
// The address without typing slips and with the domain of a known provider when it looks mistyped, otherwise empty
export const fixMail = (value: string) => {
  const typed = value.trim();
  const clean = typed.replace(/\s+/g, "").replace(/@+/g, "@").replace(/,/g, ".").replace(/\.+$/, "");
  const missing = clean.includes("@") ? undefined : KNOWN.find((item) => clean.toLowerCase().endsWith(item) && clean.length > item.length);
  const whole = missing ? `${clean.slice(0, -missing.length).replace(/\.$/, "")}@${missing}` : clean;
  const parts = whole.match(/^([^@]+)@([^@]+)$/);
  if (!parts) return "";
  const domain = fixDomain(parts[2].toLowerCase());
  const fixed = `${parts[1]}@${domain}`;
  return domain.includes(".") && fixed.toLowerCase() !== typed.toLowerCase() ? fixed : "";
};
// Providers that finish the address right after the at sign, none once the domain is whole or unknown
export const offerDomains = (value: string) => {
  const typed = value.trim().toLowerCase().match(/^[^\s@]+@([^\s@]*)$/)?.[1];
  if (typed === undefined || KNOWN.includes(typed) || ALSO_REAL.includes(typed)) return [];
  return KNOWN.filter((domain) => domain.startsWith(typed)).slice(0, OFFERED);
};