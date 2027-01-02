"use client";

import { useEffect, useRef, type FC } from "react";
import StudioButton from "@/components/buttons/StudioButton";
import { lockScroll, unlockScroll } from "@/lib/lenis";
import { paintCover } from "@/lib/motion/cover";
import { MARK_DRAWN, MARK_WIPED } from "@/lib/motion/markStroke";
import { motionAllowed } from "@/lib/motion/setup";
import { BC_PATH } from "@/types/brand";
import ReturnCountdown from "./ReturnCountdown";

const SCREEN = [
  "fixed inset-0 z-95 m-0 size-full max-h-none max-w-none content-center overflow-auto border-0 bg-lime px-side py-6",
  "font-text tracking-normal text-ink backdrop:bg-transparent open:grid",
].join(" ");
const MARK = "w-full overflow-visible max-mid:w-[52vw]";

type ConfirmSentProps = {
  lines: string[];
  title?: string;
  onClose: () => void;
};
// Draws the mark, turns it into a tick and lets the text rise
const play = (screen: HTMLElement) => {
  const [mark, tick, ...lines] = screen.querySelectorAll<SVGPathElement>("[data-mark] path");
  if (!motionAllowed()) {
    mark.style.display = tick.style.display = "none";
    return;
  }
  lines.forEach((line) => (line.style.display = "none"));
  const easing = "cubic-bezier(.5,0,.2,1)";
  mark.style.strokeDasharray = tick.style.strokeDasharray = "1 2";
  tick.style.opacity = "0";
  mark.animate(MARK_DRAWN, { duration: 900, easing, fill: "both" });
  mark.animate(MARK_WIPED, { duration: 450, delay: 1150, easing: "ease-in", fill: "forwards" }).onfinish = () => {
    mark.style.display = "none";
  };
  tick.animate(
    [
      { strokeDashoffset: 1, opacity: 1 },
      { strokeDashoffset: 0, opacity: 1 },
    ],
    { duration: 520, delay: 1450, easing, fill: "forwards" }
  ).onfinish = () => {
    lines.forEach((line) => (line.style.display = ""));
    tick.style.display = "none";
  };
  screen.querySelectorAll("[data-rise]").forEach((element, index) =>
    element.animate(
      [
        { opacity: 0, transform: "translateY(46px)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: 620, delay: 350 + index * 130, easing: "cubic-bezier(.2,.9,.2,1)", fill: "both" }
    )
  );
};
const ConfirmSent: FC<ConfirmSentProps> = ({ lines, title = "Mám to.", onClose }) => {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const screen = ref.current;
    if (!screen) return;
    const from = document.activeElement as HTMLElement | null;
    let cancelled = false;
    let shown = false;
    const cover = motionAllowed() ? paintCover() : null;
    lockScroll();
    from?.blur();
    const show = () => {
      if (cancelled) return;
      screen.showModal();
      shown = true;
      play(screen);
      screen.querySelector("h2")?.focus({ preventScroll: true });
    };
    if (cover) cover.done.then(show);
    else show();
    return () => {
      cancelled = true;
      if (shown) screen.close();
      unlockScroll();
      const back = () => {
        if (from?.isConnected) from.focus({ preventScroll: true });
      };
      if (shown && cover) cover.off().then(back);
      else {
        cover?.remove();
        back();
      }
    };
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={title}
      data-surface="lime"
      data-clarity-mask="true"
      onClose={(event) => {
        if (!event.currentTarget.open) onClose();
      }}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className={SCREEN}
    >
      <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] items-center gap-[clamp(24px,6vw,100px)] max-mid:grid-cols-[minmax(0,1fr)] max-mid:gap-2.5">
        <svg data-mark viewBox="2 7 96 90" fill="none" stroke="currentColor" strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={MARK}>
          <path pathLength={1} d={BC_PATH}/>
          <path pathLength={1} d="M20 54L43 78L88 24"/>
          <path d="M20 54L43 78"/>
          <path d="M43 78L88 24"/>
        </svg>
        <div>
          <h2 tabIndex={-1} data-rise className="font-heading text-[length:clamp(56px,10.5vw,170px)]/[0.98] font-semibold tracking-heading outline-0">
            {title}
          </h2>
          {lines.map((line) => (
            <p key={line} data-rise className="mt-4 text-[length:clamp(20px,2vw,28px)]/[1.42] font-semibold text-ink wrap-anywhere">
              {line}
            </p>
          ))}
          <div data-rise className="mt-7.5">
            <StudioButton type="button" onClick={onClose}>
              Zpět na web
            </StudioButton>
          </div>
          <div data-rise className="mt-3"><ReturnCountdown onEnd={onClose}/></div>
        </div>
      </div>
    </dialog>
  );
};
export default ConfirmSent;