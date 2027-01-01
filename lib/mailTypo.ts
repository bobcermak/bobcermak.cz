const KNOWN = "seznam.cz gmail.com email.cz centrum.cz post.cz volny.cz atlas.cz outlook.com outlook.cz hotmail.com icloud.com yahoo.com zoznam.sk azet.sk".split(" ");
const ALSO_REAL = "mail.com email.com ymail.com mail.cz posta.cz hotmail.cz yahoo.cz centrum.sk post.sk atlas.sk outlook.sk".split(" ");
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
// The address with the domain of a known provider when the typed one looks mistyped, otherwise empty
export const fixMail = (value: string) => {
  const parts = value.trim().match(/^([^\s@]+)@([^\s@]+)$/);
  if (!parts) return "";
  const [, name, typed] = parts;
  const domain = typed.toLowerCase().replace(/,/g, ".");
  if (KNOWN.includes(domain) || ALSO_REAL.includes(domain)) return domain === typed.toLowerCase() ? "" : `${name}@${domain}`;
  if (domain === "gmail.cz" || domain === "gmail.sk") return `${name}@gmail.com`;
  const sameName = KNOWN.find((item) => item.split(".")[0] === domain && item !== "outlook.cz");
  if (sameName) return `${name}@${sameName}`;
  const [edits, closest] = KNOWN.map((item) => [distance(domain, item), item] as const).sort((a, b) => a[0] - b[0])[0];
  const near = edits === 1 || (edits === 2 && domain.length > 8 && domain.split(".").at(-1) === closest.split(".").at(-1) && domain[0] === closest[0]);
  return near ? `${name}@${closest}` : "";
};