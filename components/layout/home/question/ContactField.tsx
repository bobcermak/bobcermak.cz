"use client";

import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type FC, type RefObject } from "react";
import ErrorBubble from "@/components/forms/ErrorBubble";
import MailHint from "@/components/forms/MailHint";
import { drawFieldOutline } from "@/lib/motion/fieldOutline";
import { codeLength, countryOf, OTHER_COUNTRY, type PhoneCountry } from "@/lib/phone";
import PhoneDial from "./PhoneDial";
import PrefixButton from "./PrefixButton";
import DrawnCheck from "./DrawnCheck";
import { FIELD, FIELD_LIGHT, LABEL } from "./styles";
import { countDigits, type ContactState } from "./useContactField";

const CHECK_MS = 900;

type ContactFieldProps = { readOnly: boolean; contact: ContactState; error: string; onCheck: () => void; inputRef: RefObject<HTMLInputElement | null>; phoneOnly?: boolean };
const ContactField: FC<ContactFieldProps> = ({ readOnly, contact, error, onCheck, inputRef, phoneOnly }) => {
  const id = useId();
  const button = useRef<HTMLButtonElement>(null);
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const country = countryOf(contact.country);
  const other = contact.country === OTHER_COUNTRY;
  const digitsAfter = useRef<number | null>(null);
  const { value, isPhone } = contact;
  const count = countDigits(value);
  const complete = isPhone && !contact.error();
  const fieldStyle = phoneOnly ? FIELD_LIGHT : FIELD;
  const isTel = phoneOnly || isPhone || /^[\d+]/.test(value);

  useEffect(() => {
    if (!isPhone || !value) return;
    const timer = setTimeout(onCheck, CHECK_MS);
    return () => clearTimeout(timer);
  }, [value, isPhone, onCheck]);
  useLayoutEffect(() => {
    const input = inputRef.current;
    const after = digitsAfter.current;
    digitsAfter.current = null;
    if (!input || !isPhone || after === null) return;
    let place = input.value.length;
    for (let left = after; left > 0 && place > 0; ) if (/\d/.test(input.value[--place])) left--;
    while (after && input.value[place - 1] === " ") place--;
    input.setSelectionRange(place, place);
  });
  const change = (input: HTMLInputElement, deletesForward: boolean) => {
    const caret = input.selectionStart ?? input.value.length;
    const before = input.value.slice(0, caret);
    let after = input.value.slice(caret);
    if (deletesForward && isPhone && countDigits(before + after) === count) after = after.replace(/\d/, "");
    digitsAfter.current = countDigits(after);
    contact.type(before + after);
  };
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
    <div
      onBlur={(event) => {
        if (value.trim() && !event.currentTarget.contains(event.relatedTarget)) onCheck();
      }}
    >
      <label htmlFor={id} className={LABEL}>{phoneOnly ? "Telefon" : "E-mail nebo telefon"}</label>
      <div className={`mt-1.75 flex ${other ? "gap-1.25" : "gap-1.5"} ${phoneOnly ? "[&>button]:border-2 [&>button]:border-ink" : ""}`}>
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
              className={`${fieldStyle} h-full pr-1.5! pl-6.25! font-bold!`}
            />
          </span>
        )}
        <div className="relative min-w-0 flex-1">
          <input
            ref={inputRef}
            id={id}
            name={isTel ? "tel" : "email"}
            type={phoneOnly ? "tel" : "text"}
            inputMode={phoneOnly ? "tel" : "email"}
            autoComplete={isTel ? "tel" : "email"}
            autoCapitalize="none"
            spellCheck={false}
            placeholder={isPhone ? country.example : "jan@firma.cz nebo 777 123 456"}
            value={contact.value}
            readOnly={readOnly}
            onChange={(event) => change(event.target, (event.nativeEvent as InputEvent).inputType === "deleteContentForward")}
            onFocus={(event) => drawFieldOutline(event.currentTarget)}
            onBlur={contact.keep}
            aria-invalid={!!error || undefined}
            aria-describedby={`${id}-error`}
            className={`${fieldStyle} ${isPhone ? "pr-16!" : ""}`}
          />
          {isPhone && count > 0 && (
            <span aria-hidden="true" className={`pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-[15px] font-bold tabular-nums ${phoneOnly ? "text-ink" : "text-on-dark-soft"}`}>
              {complete ? <DrawnCheck className={phoneOnly ? "[&>path]:stroke-ink" : ""}/> : country.min === country.max && !value.startsWith("+") && `${count}/${country.max}`}
            </span>
          )}
        </div>
      </div>
      {!phoneOnly && (
        <MailHint
          value={contact.email}
          onFix={(next) => {
            contact.type(next);
            inputRef.current?.focus({ preventScroll: true });
          }}
        />
      )}
      <div className="[&>:not(:empty)]:mt-4.5! [&>:not(:empty)]:pb-4!"><ErrorBubble id={`${id}-error`} text={error}/></div>
      {anchor && <PhoneDial current={contact.country} anchor={anchor} onPick={pick} onClose={close}/>}
    </div>
  );
};
export default ContactField;