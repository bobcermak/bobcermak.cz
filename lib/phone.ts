export type PhoneCountry = { id: string; code: string; name: string; groups: number[]; min: number; max: number; example: string };
export const OTHER_COUNTRY = "xx";
const ROWS: [string, string, string, number[], number, number, string][] = [
  ["cz", "420", "Česko", [3, 3, 3], 9, 9, "777 123 456"],
  ["sk", "421", "Slovensko", [3, 3, 3], 9, 9, "901 123 456"],
  ["pl", "48", "Polsko", [3, 3, 3], 9, 9, "501 123 456"],
  ["de", "49", "Německo", [3, 3, 5], 7, 11, "151 234 56789"],
  ["at", "43", "Rakousko", [3, 3, 4], 7, 12, "664 123 4567"],
  ["hu", "36", "Maďarsko", [2, 3, 4], 8, 9, "20 123 4567"],
  ["ua", "380", "Ukrajina", [2, 3, 2, 2], 9, 9, "67 123 45 67"],
  ["gb", "44", "Británie", [4, 6], 9, 10, "7400 123456"],
  ["ch", "41", "Švýcarsko", [2, 3, 2, 2], 9, 9, "78 123 45 67"],
  [OTHER_COUNTRY, "", "Jiná země", [3, 3, 3, 3, 3], 5, 14, "612 345 678"],
];
export const PHONE_COUNTRIES: PhoneCountry[] = ROWS.map(([id, code, name, groups, min, max, example]) => ({ id, code, name, groups, min, max, example }));
export const countryOf = (id: string) => PHONE_COUNTRIES.find((item) => item.id === id) ?? PHONE_COUNTRIES[0];
const NAMED = "1 US USA a Kanada,7 RU Rusko a Kazachstán,20 EG Egypt,27 ZA Jižní Afrika,30 GR Řecko,31 NL Nizozemsko,32 BE Belgie,33 FR Francie,34 ES Španělsko,39 IT Itálie,40 RO Rumunsko,45 DK Dánsko,46 SE Švédsko,47 NO Norsko,52 MX Mexiko,55 BR Brazílie,61 AU Austrálie,64 NZ Nový Zéland,66 TH Thajsko,81 JP Japonsko,82 KR Jižní Korea,84 VN Vietnam,86 CN Čína,90 TR Turecko,91 IN Indie,351 PT Portugalsko,352 LU Lucembursko,353 IE Irsko,354 IS Island,355 AL Albánie,356 MT Malta,357 CY Kypr,358 FI Finsko,359 BG Bulharsko,370 LT Litva,371 LV Lotyšsko,372 EE Estonsko,373 MD Moldavsko,375 BY Bělorusko,376 AD Andorra,377 MC Monako,381 RS Srbsko,382 ME Černá Hora,383 XK Kosovo,385 HR Chorvatsko,386 SI Slovinsko,387 BA Bosna a Hercegovina,389 MK Severní Makedonie,423 LI Lichtenštejnsko,971 AE Emiráty,972 IL Izrael,995 GE Gruzie";
export const OTHER_CODES: Record<string, { short: string; name: string }> = Object.fromEntries(
  NAMED.split(",").map((row) => {
    const [code, short, ...name] = row.split(" ");
    return [code, { short, name: name.join(" ") }];
  })
);
export const codeLength = (digits: string) => {
  if (/^[17]/.test(digits)) return 1;
  return /^(2[07]|3[0-469]|4[013-9]|5[1-8]|6[0-6]|8[1246]|9[0-58])/.test(digits) ? 2 : 3;
};
export const groupDigits = (digits: string, groups: number[]) => {
  const parts: string[] = [];
  let rest = digits;
  for (const size of groups) {
    if (!rest) break;
    parts.push(rest.slice(0, size));
    rest = rest.slice(size);
  }
  if (rest) parts.push(rest);
  return parts.join(" ");
};
// What is wrong with a number typed next to the chosen country, empty when nothing
export const phoneError = (countryId: string, otherCode: string, digits: string) => {
  const country = countryOf(countryId);
  const other = country.id === OTHER_COUNTRY;
  const count = digits.length;
  if (other && !otherCode) return "Doplňte předvolbu země, třeba 33 pro Francii.";
  if (!count) return "Doplňte telefon, ať mám kam zavolat.";
  if (other) {
    if (otherCode.length < codeLength(otherCode)) return `Předvolba +${otherCode} není celá.`;
    return count < country.min || count + otherCode.length < 7 || count + otherCode.length > 15 ? "Zkontrolujte číslo, délka nesedí." : "";
  }
  if (count >= country.min && count <= country.max) return "";
  return country.min === country.max
    ? `Za předvolbou +${country.code} má být ${country.min} číslic, teď jich je ${count}.`
    : `Zkontrolujte číslo, za +${country.code} má být ${country.min} až ${country.max} číslic.`;
};
// Cuts the digits to the longest number of the country and takes off its own code typed without a plus
export const fitDigits = (digits: string, countryId: string, otherCode: string) => {
  const { id, code, min, max } = countryOf(countryId);
  if (id === OTHER_COUNTRY) return digits.slice(0, Math.min(max, 15 - otherCode.length));
  if (min !== max || !digits.startsWith(code)) return digits.slice(0, max);
  return digits.length < code.length + max ? digits : digits.slice(code.length, code.length + max);
};
const split = (international: string) => {
  const digits = international.slice(1);
  const known = PHONE_COUNTRIES.find((item) => item.code && digits.startsWith(item.code));
  const code = known?.code ?? digits.slice(0, codeLength(digits));
  return { country: known ?? countryOf(OTHER_COUNTRY), code, national: digits.slice(code.length) };
};
// The number in the international form, or null when the country code or the count of digits is wrong
export const normalizePhone = (typed: string) => {
  const compact = typed.replace(/\s/g, "");
  if (!/^\+[1-9]\d{6,14}$/.test(compact)) return null;
  const { country, code, national } = split(compact);
  return phoneError(country.id, code, national) ? null : compact;
};
export const showPhone = (international: string) => {
  const { country, code, national } = split(international);
  return `+${code} ${groupDigits(national, country.groups)}`;
};