"use client";

import { useCallback, useId, useRef, useState, type FC, type RefObject } from "react";
import ErrorBubble from "@/components/forms/ErrorBubble";
import MailHint from "@/components/forms/MailHint";
import { drawFieldOutline } from "@/lib/motion/fieldOutline";
import { codeLength, countryOf, OTHER_COUNTRY, type PhoneCountry } from "@/lib/phone";
import PhoneDial from "./PhoneDial";
import PrefixButton from "./PrefixButton";
import { FIELD, LABEL } from "./styles";
import type { ContactState } from "./useContactField";

type ContactFieldProps = { readOnly: boolean; contact: ContactState; error: string; inputRef: RefObject<HTMLInputElement | null> };
const ContactField: FC<ContactFieldProps> = ({ readOnly, contact, error, inputRef }) => {
  const id = useId();
  const button = useRef<HTMLButtonElement>(null);
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const country = countryOf(contact.country);
  const other = contact.country === OTHER_COUNTRY;
  const close = useCallback(
    (refocus: boolean) => {
      setAnchor(null);
      if (refocus) button.current?.focus({ preventScroll: true });
    },
    []
  );
  const pick = (next: PhoneCountry) => {
    contact.pick(next);
    setAnchor(null);
    requestAnimationFrame(() => inputRef.current?.focus({ preventScroll: true }));
  };
  const typeCode = (typed: string) => {
    contact.typeCode(typed);
    const digits = typed.replace(/\D/g, "").replace(/^0+/, "");
    if (digits && digits.length >= codeLength(digits)) requestAnimationFrame(() => inputRef.current?.focus({ preventScroll: true }));
  };
  return (
    <div>
      <label htmlFor={id} className={LABEL}>E-mail nebo telefon</label>
      <div className={`mt-1.75 flex ${other ? "gap-1.25" : "gap-1.5"}`}>
        {contact.isPhone && (
          <PrefixButton ref={button} country={country} otherCode={other ? contact.code : ""} open={!!anchor} onToggle={(element) => setAnchor(anchor ? null : element)}/>
        )}
        {contact.isPhone && other && (
          <span className="relative w-19.5 flex-none max-tablet:w-17.5">
            <b aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[18px]">+</b>
            <input
              aria-label="Vlastní předvolba země bez plus"
              inputMode="numeric"
              autoComplete="off"
              maxLength={4}
              placeholder="33"
              value={contact.code}
              onChange={(event) => typeCode(event.target.value)}
              onKeyDown={(event) => {
                if (event.key !== "Enter") return;
                event.preventDefault();
                inputRef.current?.focus({ preventScroll: true });
              }}
              onFocus={(event) => drawFieldOutline(event.currentTarget)}
              className={`${FIELD} h-full pr-1.5! pl-6.25! font-bold!`}
            />
          </span>
        )}
        <div className="relative min-w-0 flex-1">
          <input
            ref={inputRef}
            id={id}
            type="text"
            inputMode="email"
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
            placeholder={contact.isPhone ? country.example : "jan@firma.cz nebo 777 123 456"}
            value={contact.value}
            readOnly={readOnly}
            onChange={(event) => contact.type(event.target.value, event.target.selectionStart === event.target.value.length)}
            onFocus={(event) => drawFieldOutline(event.currentTarget)}
            onBlur={contact.keep}
            aria-invalid={!!error || undefined}
            aria-describedby={`${id}-error`}
            className={FIELD}
          />
        </div>
      </div>
      <MailHint
        value={contact.email}
        onFix={(next) => {
          contact.type(next);
          inputRef.current?.focus({ preventScroll: true });
        }}
      />
      <div className="[&>:not(:empty)]:mt-4.5! [&>:not(:empty)]:pb-4!"><ErrorBubble id={`${id}-error`} text={error}/></div>
      {anchor && <PhoneDial current={contact.country} anchor={anchor} onPick={pick} onClose={close}/>}
    </div>
  );
};
export default ContactField;