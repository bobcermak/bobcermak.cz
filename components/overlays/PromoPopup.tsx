"use client";

import { useEffect, useState, type FC } from "react";
import StudioButton from "@/components/buttons/StudioButton";
import { useSiteSettings } from "@/contexts/SiteSettingsContext";
import { useConsent } from "@/contexts/ConsentContext";
import { CALCULATOR_SECTION_ID } from "@/types/navigation";
import { PROMO_STORAGE_KEY, promoHref } from "@/types/promo";
import Dialog from "./Dialog";

const RETRY_MS = 1000;
const FIELDS = "input:not([type]), input[type=text], input[type=email], input[type=tel], textarea";
const storageKey = (version: string) => (version ? `${PROMO_STORAGE_KEY}:${version}` : PROMO_STORAGE_KEY);
const wasDismissed = (version: string) => {
  try {
    return sessionStorage.getItem(storageKey(version)) === "1";
  } catch {
    return false;
  }
};
const rememberDismissed = (version: string) => {
  try {
    sessionStorage.setItem(storageKey(version), "1");
  } catch {
  }
};
// Never over another window, the menu, a half filled form or a discount on its way
const isBusy = () =>
  !!document.querySelector("dialog[open], [role=dialog], [data-ghost], [aria-busy=true]") ||
  !!document.activeElement?.matches("input, textarea, select") ||
  [...document.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>(FIELDS)].some((field) => field.value.trim());
const PromoPopup: FC = () => {
  //Hooks
  const {
    updatedAt,
    promoEnabled,
    promoEyebrow,
    promoTitleBefore,
    promoTitleHighlight,
    promoTitleAfter,
    promoLead,
    promoCta,
    promoDelayMs,
  } = useSiteSettings();
  const { state: consent } = useConsent();
  const [open, setOpen] = useState<boolean>(false);

  useEffect(() => {
    if (!promoEnabled || !consent || wasDismissed(updatedAt)) return;
    const attempt = () => {
      if (isBusy()) timer = window.setTimeout(attempt, RETRY_MS);
      else setOpen(true);
    };
    let timer = window.setTimeout(attempt, promoDelayMs);
    return () => window.clearTimeout(timer);
  }, [promoEnabled, consent, updatedAt, promoDelayMs]);
  const close = () => {
    rememberDismissed(updatedAt);
    setOpen(false);
  };
  if (!open || !promoEnabled) return null;
  return (
    <Dialog kind="roll" labelledBy="promo-title" onClose={close}>
      {(dismiss) => (
        <>
          <p className="mb-2 pr-12 text-[17px] font-bold text-ink">{promoEyebrow}</p>
          <h2 id="promo-title" className="pr-12 font-heading text-[length:clamp(28px,4vw,50px)]/[1.08] font-semibold tracking-heading">
            {promoTitleBefore} <span className="box-decoration-clone bg-lime px-[0.08em]">{promoTitleHighlight}</span> {promoTitleAfter}
          </h2>
          <p className="mt-4.5 mb-6 text-[19px]/[1.42] text-ink">{promoLead}</p>
          <StudioButton href={promoHref(CALCULATOR_SECTION_ID)} icon="calculator" onClick={dismiss}>
            {promoCta}
          </StudioButton>
        </>
      )}
    </Dialog>
  );
};
export default PromoPopup;