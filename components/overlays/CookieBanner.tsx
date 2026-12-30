"use client";

import { useEffect, useRef, useState, type FC } from "react";
import Link from "next/link";
import StudioButton from "@/components/buttons/StudioButton";
import { useConsent } from "@/contexts/ConsentContext";
import { onFirstInteraction } from "@/lib/firstInteraction";
import { biteCookie, eatCookie, rollIn, spinCookie, throwCookie } from "@/lib/motion/cookie";
import { fold } from "@/lib/motion/fold";
import { closeWindow, traceWindow, type Closing } from "@/lib/motion/popup";
import { motionAllowed } from "@/lib/motion/setup";
import { attachSway } from "@/lib/motion/sway";
import { CONSENT_DELAY_MS, CONSENT_TEXTS } from "@/types/consent";
import Cookie from "./Cookie";

const TOAST_MS = 2600;
const PANEL = [
  "fixed bottom-6 left-6 isolate z-90 w-[min(480px,calc(100vw-24px))] rounded-window px-6.5 pt-6.5 pb-5",
  "font-text text-[17px]/[1.42] tracking-normal text-ink max-mid:bottom-3 max-mid:left-3 max-mid:px-4 max-mid:pt-4 max-mid:pb-2 max-mid:text-base/[1.35]",
].join(" ");
const BUTTONS = [
  "mt-4.5 grid grid-cols-2 gap-2 max-mid:mt-3 max-mid:gap-1.5",
  "[&>button]:min-h-12.5 max-mid:[&>button]:min-h-11.5 [&>button]:text-base [&>button>span:first-child]:flex-1 [&>button>span:first-child]:px-2.5",
  "max-mid:[&>button>span:nth-child(2)]:hidden",
].join(" ");
const TEXT = "text-[length:inherit] leading-[inherit] text-ink";
const MORE = "min-h-11 cursor-pointer font-bold underline underline-offset-3";

const CookieBanner: FC = () => {
  //Hooks
  const { state, accept, reject } = useConsent();
  const [visible, setVisible] = useState<boolean>(false);
  const [details, setDetails] = useState<boolean>(false);
  const [toast, setToast] = useState<string>("");
  const panelRef = useRef<HTMLDivElement>(null);
  const detailsRef = useRef<HTMLDivElement>(null);
  const leavingRef = useRef<boolean>(false);

  const leave = (way?: Closing) => {
    if (panelRef.current) closeWindow(panelRef.current, way);
    setVisible(false);
    setDetails(false);
  };
  useEffect(() => {
    if (state) {
      if (!leavingRef.current && panelRef.current) leave();
      return;
    }
    leavingRef.current = false;
    let timer = 0;
    const stop = onFirstInteraction(() => {
      timer = window.setTimeout(() => setVisible(true), CONSENT_DELAY_MS);
    });
    return () => {
      stop();
      window.clearTimeout(timer);
    };
  }, [state]);
  useEffect(() => {
    const panel = panelRef.current;
    if (!visible || !panel) return;
    const cookie = panel.querySelector<HTMLElement>("[data-cookie]");
    const picture = cookie?.querySelector("svg");
    const stopSway = cookie && picture ? attachSway(cookie, picture, { turn: 9, hz: 2 }) : undefined;
    let stopTrace: (() => void) | undefined;
    const stopRoll = rollIn(panel, () => (stopTrace = traceWindow(panel)));
    return () => {
      stopRoll();
      stopTrace?.();
      stopSway?.();
    };
  }, [visible]);
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), TOAST_MS);
    return () => window.clearTimeout(timer);
  }, [toast]);
  const answer = (yes: boolean) => {
    const panel = panelRef.current;
    if (!panel || leavingRef.current) return;
    leavingRef.current = true;
    panel.inert = true;
    setToast(yes ? CONSENT_TEXTS.accepted : CONSENT_TEXTS.rejected);
    if (yes) accept();
    else reject();
    if (!motionAllowed()) leave();
    else if (yes) eatCookie(panel, () => leave("stroke"));
    else throwCookie(panel, () => leave("fold"));
  };
  const toggle = () => {
    if (!detailsRef.current || !panelRef.current) return;
    fold(detailsRef.current, !details);
    spinCookie(panelRef.current, !details);
    setDetails(!details);
  };
  return (
    <>
      {visible && (
        <div ref={panelRef} role="region" aria-label={CONSENT_TEXTS.title} className={PANEL}>
          <i data-back aria-hidden="true" className="absolute inset-0 -z-1 rounded-window bg-paper shadow-[0_18px_60px_rgb(0_0_0/0.22)]"/>
          <p data-rise className="pr-23 text-[19px] leading-[1.42] font-bold text-ink max-mid:text-[17px]">{CONSENT_TEXTS.question}</p>
          <p data-rise className={`mt-2 ${TEXT}`}>{CONSENT_TEXTS.lead}</p>
          <div ref={detailsRef} id="cookie-details" hidden className="mt-3.5 border-t-2 border-ink pt-3 text-base">
            <p className={TEXT}><b>Nezbytné:</b> {CONSENT_TEXTS.necessary}</p>
            <p className={`mt-2 ${TEXT}`}><b>Měření:</b> {CONSENT_TEXTS.analytics}</p>
            <p className={`mt-2 ${TEXT}`}>
              <Link href="/cookies" className="font-bold underline underline-offset-3">{CONSENT_TEXTS.all}</Link>
            </p>
          </div>
          <div data-rise className={BUTTONS}>
            <StudioButton type="button" variant="lime" icon="check" onClick={() => answer(true)}>
              {CONSENT_TEXTS.accept}
            </StudioButton>
            <StudioButton type="button" icon="no" onClick={() => answer(false)}>
              {CONSENT_TEXTS.reject}
            </StudioButton>
          </div>
          <button data-rise type="button" aria-expanded={details} aria-controls="cookie-details" onClick={toggle} className={MORE}>
            {details ? CONSENT_TEXTS.less : CONSENT_TEXTS.more}
          </button>
          <Cookie onClick={() => panelRef.current && biteCookie(panelRef.current)}/>
          <svg data-trace aria-hidden="true" className="pointer-events-none absolute inset-0 size-full max-w-none overflow-visible">
            <path pathLength={1} fill="none" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" className="stroke-ink [stroke-dasharray:1_2] [stroke-dashoffset:1]"/>
          </svg>
        </div>
      )}
      <div role="status" className="pointer-events-none fixed inset-x-4 bottom-6.5 z-100 flex justify-center max-mid:bottom-5">
        {toast && (
          <p className="rounded-option bg-ink px-5.5 py-3.75 font-text font-bold tracking-normal text-paper ring-3 ring-lime motion-safe:animate-toast">
            {toast}
          </p>
        )}
      </div>
    </>
  );
};
export default CookieBanner;