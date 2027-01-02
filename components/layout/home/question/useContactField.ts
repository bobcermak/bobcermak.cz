"use client";

import { useCallback, useEffect, useState } from "react";
import { keepKnown, readKnown } from "@/lib/knownContact";
import { codeLength, countryOf, fitDigits, groupDigits, normalizePhone, OTHER_COUNTRY, PHONE_COUNTRIES, phoneError, showPhone, type PhoneCountry } from "@/lib/phone";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
type Contact = { value: string; isPhone: boolean; chosen: boolean; country: string; code: string };
export const EMPTY: Contact = { value: "", isPhone: false, chosen: false, country: "cz", code: "" };
export const countDigits = (value: string) => value.replace(/\D/g, "").length;
// One field for both, digits turn it into a phone number with a country code and letters turn it back
export const readTyped = (previous: Contact, typed: string): Contact => {
  let value = typed.trim() ? typed : typed.trim();
  const short = value.trim();
  const isPhone = short
    ? !/[^\d+()\s./-]/.test(short) && (previous.isPhone || short.startsWith("+") || short.replace(/\D/g, "").length > 1)
    : previous.chosen;
  if (!isPhone) return { ...previous, isPhone, value: previous.isPhone ? value.replace(/\s/g, "") : value };
  let { country, code } = previous;
  value = value.replace(/^\s*00/, "+");
  if (value.startsWith("+")) {
    const digits = value.replace(/\D/g, "");
    const length = codeLength(digits);
    if (!digits || digits.length < length) return { ...previous, isPhone, value: `+${digits}` };
    const prefix = digits.slice(0, length);
    const known = PHONE_COUNTRIES.find((item) => item.code === prefix);
    country = known?.id ?? OTHER_COUNTRY;
    code = known ? "" : prefix;
    value = digits.slice(length);
  }
  if (country !== OTHER_COUNTRY && !["cz", "pl"].includes(country)) value = value.replace(/^\s*0/, "");
  if (/[^\d\s]/.test(value)) return { ...previous, isPhone, country, code, value };
  const digits = value.replace(/\D/g, "");
  const fitting = fitDigits(digits, country, code);
  const full = previous.isPhone && country === previous.country && countDigits(previous.value) === fitting.length;
  const oneTooMany = full && digits.length === fitting.length + 1 && digits.startsWith(fitting);
  value = oneTooMany ? previous.value : groupDigits(fitting, countryOf(country).groups);
  return { ...previous, isPhone, country, code, value };
};
const fromInternational = (phone: string): Contact => readTyped({ ...EMPTY, isPhone: true }, showPhone(phone));
const international = ({ value, country, code }: Contact) => `+${countryOf(country).code || code}${value.replace(/\D/g, "")}`;

const PHONE_EMPTY: Contact = { ...EMPTY, isPhone: true, chosen: true };
const NOT_PHONE = /[^\d+()\s./-]/g;

export const useContactField = ({ phoneOnly = false } = {}) => {
  const [contact, setContact] = useState<Contact>(phoneOnly ? PHONE_EMPTY : EMPTY);

  useEffect(() => {
    const fill = () =>
      setContact((current) => {
        if (current.value) return current;
        const { email, phone } = readKnown();
        if (phone && normalizePhone(phone)) return fromInternational(phone);
        return email && !phoneOnly ? { ...EMPTY, value: email } : current;
      });
    fill();
    window.addEventListener("bc-known", fill);
    return () => window.removeEventListener("bc-known", fill);
  }, [phoneOnly]);
  const type = useCallback(
    (typed: string) => setContact((current) => readTyped(current, phoneOnly ? typed.replace(NOT_PHONE, "") : typed)),
    [phoneOnly]
  );
  const typeCode = useCallback((typed: string) => {
    const digits = typed.replace(/\D/g, "").replace(/^0+/, "");
    const length = codeLength(digits);
    const prefix = digits.slice(0, length);
    const known = digits.length >= length && PHONE_COUNTRIES.find((item) => item.code && item.code === prefix);
    setContact((current) => ({ ...current, ...(known ? { country: known.id, code: "" } : { code: prefix }) }));
  }, []);
  const pick = useCallback((next: PhoneCountry) => {
    setContact((current) => {
      const digits = current.value.replace(/\D/g, "");
      return { ...current, isPhone: true, chosen: true, country: next.id, code: "", value: groupDigits(digits, next.groups) };
    });
  }, []);
  const error = () => {
    const typed = contact.value.trim();
    if (typed.startsWith("+")) return `Předvolba ${typed} není celá.`;
    if (contact.isPhone) return phoneError(contact.country, contact.code, typed.replace(/\D/g, ""));
    if (!typed) return "Doplňte e-mail nebo telefon, ať mám kam odpovědět.";
    if (EMAIL.test(typed)) return "";
    return /[@a-z]/i.test(typed) ? "Zkontrolujte e-mail, má vypadat jako jan@vasefirma.cz." : "Doplňte celé číslo nebo e-mail.";
  };
  const keep = () => {
    if (error()) return;
    if (phoneOnly) return keepKnown({ phone: international(contact) });
    keepKnown(contact.isPhone ? { phone: international(contact), email: "" } : { email: contact.value.trim(), phone: "" });
  };
  const email = contact.isPhone ? "" : contact.value.trim();
  const phone = contact.isPhone ? international(contact) : "";
  return { ...contact, email, phone, type, typeCode, pick, error, keep };
};
export type ContactState = ReturnType<typeof useContactField>;