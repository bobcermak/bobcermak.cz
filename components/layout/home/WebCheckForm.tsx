"use client";

import { useId, useRef, useState, type FC, type SubmitEvent } from "react";
import StudioButton from "@/components/buttons/StudioButton";
import SiteLink from "@/components/buttons/SiteLink";
import ErrorBubble from "@/components/forms/ErrorBubble";
import { shakeField } from "@/lib/motion/bubble";
import { drawFieldOutline } from "@/lib/motion/fieldOutline";
import { ADDRESS_ERROR, cleanAddress, keepAddress, WEB_CHECK_HREF } from "@/lib/webCheck";

const FIELD = [
  "min-h-15.5 min-w-0 flex-[1_1_220px] rounded-button border-3 border-ink bg-paper px-5 text-[21px] font-semibold text-ink placeholder:text-mute",
  "focus:shadow-[0_0_0_4px_var(--color-ink)]! focus:outline-0! data-drawn:shadow-none! aria-invalid:border-error-line",
].join(" ");
// The address goes on in the memory of the tab, so it never gets into the link
const WebCheckForm: FC = () => {
  const id = useId();
  const fieldRef = useRef<HTMLInputElement>(null);
  const linkRef = useRef<HTMLAnchorElement>(null);
  const [error, setError] = useState("");
  const send = (event: SubmitEvent) => {
    event.preventDefault();
    const field = fieldRef.current;
    if (!field) return;
    const address = cleanAddress(field.value);
    if (!address) {
      setError(ADDRESS_ERROR);
      shakeField(field);
      return field.focus();
    }
    keepAddress(address);
    linkRef.current?.click();
  };
  const correct = () => {
    if (error && cleanAddress(fieldRef.current?.value ?? "")) setError("");
  };
  return (
    <form action={WEB_CHECK_HREF} noValidate onSubmit={send}>
      <label htmlFor={id} className="mb-2 block text-[18px]/[1.5] font-bold">Adresa webu</label>
      <div className="relative flex flex-wrap gap-2 max-mid:[&>button]:w-full max-mid:[&>button>span:first-child]:flex-1">
        <input
          ref={fieldRef}
          id={id}
          type="text"
          inputMode="url"
          autoComplete="url"
          autoCapitalize="off"
          spellCheck={false}
          placeholder="vasefirma.cz"
          aria-invalid={!!error || undefined}
          aria-describedby={`${id}-error`}
          onChange={correct}
          onFocus={(event) => drawFieldOutline(event.currentTarget)}
          className={FIELD}
        />
        <StudioButton type="submit">Podívat se</StudioButton>
      </div>
      <ErrorBubble id={`${id}-error`} text={error}/>
      <SiteLink ref={linkRef} href={WEB_CHECK_HREF} hidden tabIndex={-1} aria-hidden="true">Lupa na web</SiteLink>
    </form>
  );
};
export default WebCheckForm;