"use client";

import { useEffect, useLayoutEffect, useRef, useState, type FC, type KeyboardEvent } from "react";
import { leaveLater } from "@/lib/motion/leave";
import { motionAllowed } from "@/lib/motion/setup";
import { countryOf, PHONE_COUNTRIES, type PhoneCountry } from "@/lib/phone";
import Flag from "./Flag";

const STEP = -33;
const FIRST_ANGLE = 18.5;
const HOLE = [
  "absolute grid aspect-square w-[19.4%] -translate-1/2 cursor-pointer place-content-center justify-items-center gap-0.75 rounded-full bg-paper text-[14px]/none font-bold text-ink",
  "[transition:background-color_0.2s,rotate_0.4s_var(--ease-jump)] hover:-rotate-9 hover:bg-lime motion-reduce:transition-none",
  "aria-pressed:bg-lime focus-visible:bg-lime focus-visible:shadow-none! focus-visible:outline-4! focus-visible:outline-offset-1! focus-visible:outline-paper! active:scale-92",
].join(" ");

type PhoneDialProps = {
  current: string;
  anchor: HTMLElement;
  onPick: (country: PhoneCountry) => void;
  onClose: (refocus: boolean) => void;
};
// A rotary dial with the flags in its holes, the chosen one turns to the stop
const PhoneDial: FC<PhoneDialProps> = ({ current, anchor, onPick, onClose }) => {
  const ref = useRef<HTMLDivElement>(null);
  const wheel = useRef<HTMLDivElement>(null);
  const turning = useRef(false);
  const code = useRef<HTMLElement>(null);
  const named = useRef(current);
  const [picked, setPicked] = useState<string | null>(null);
  const [shown, setShown] = useState(countryOf(current));

  useLayoutEffect(() => {
    const dial = ref.current!;
    dial.showPopover?.();
    const from = anchor.getBoundingClientRect();
    const size = dial.offsetWidth;
    const left = Math.max(10, Math.min(innerWidth - size - 10, from.left + from.width / 2 - size / 2));
    const top = Math.max(10, Math.min(innerHeight - size - 10, from.top + from.height / 2 - size / 2));
    dial.style.left = `${left}px`;
    dial.style.top = `${top}px`;
    dial.querySelector<HTMLButtonElement>("[aria-pressed=true]")?.focus({ preventScroll: true });
    if (!motionAllowed()) return;
    dial.style.transformOrigin = `${from.left + from.width / 2 - left}px ${from.top + from.height / 2 - top}px`;
    dial.animate([{ transform: "scale(.08) rotate(-220deg)" }, { transform: "scale(1.06) rotate(12deg)", offset: 0.62 }, { transform: "none" }], { duration: 620, easing: "cubic-bezier(.2,.7,.3,1)" });
    dial.querySelectorAll("button").forEach((hole, index) =>
      hole.animate([{ scale: 0 }, { scale: 1 }], { duration: 380, delay: 170 + index * 34, easing: "cubic-bezier(.3,1.8,.5,1)", fill: "backwards" })
    );
    return () =>
      leaveLater(dial, () => {
        dial.showPopover?.();
        return dial.animate([{ transform: "none" }, { transform: "scale(.08) rotate(160deg)" }], { duration: 340, easing: "cubic-bezier(.6,-.3,.8,.5)", fill: "forwards" });
      });
  }, [anchor]);
  useEffect(() => {
    if (named.current === shown.id) return;
    named.current = shown.id;
    if (!motionAllowed()) return;
    code.current?.animate([{ translate: "0 14px", opacity: 0 }, { translate: "0 0", opacity: 1 }], { duration: 260, easing: "cubic-bezier(.3,1.6,.5,1)" });
  }, [shown]);
  useEffect(() => {
    const away = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!ref.current?.contains(target) && !anchor.contains(target)) onClose(false);
    };
    const start = scrollY;
    const moved = () => {
      if (Math.abs(scrollY - start) > 120) onClose(false);
    };
    const resized = () => onClose(false);
    document.addEventListener("pointerdown", away, true);
    addEventListener("scroll", moved);
    addEventListener("resize", resized);
    return () => {
      document.removeEventListener("pointerdown", away, true);
      removeEventListener("scroll", moved);
      removeEventListener("resize", resized);
    };
  }, [anchor, onClose]);
  const pick = (country: PhoneCountry, index: number) => {
    if (turning.current) return;
    turning.current = true;
    setShown(country);
    setPicked(country.id);
    if (!motionAllowed() || !wheel.current) return onPick(country);
    const turn = 31.5 - STEP * index;
    wheel.current.animate(
      [
        { transform: "none", easing: "cubic-bezier(.5,0,.4,1)" },
        { transform: `rotate(${turn}deg)`, offset: 0.52, easing: "cubic-bezier(.45,0,.4,1)" },
        { transform: "rotate(-7deg)", offset: 0.9, easing: "ease-out" },
        { transform: "none" },
      ],
      { duration: 620 + index * 38 }
    ).onfinish = () => onPick(country);
  };
  const keys = (event: KeyboardEvent) => {
    const holes = [...ref.current!.querySelectorAll("button")];
    const index = holes.indexOf(document.activeElement as HTMLButtonElement);
    const go = (next: number) => {
      event.preventDefault();
      holes[(next + holes.length) % holes.length].focus();
    };
    if (event.key === "Escape" || event.key === "Tab") {
      event.preventDefault();
      event.stopPropagation();
      onClose(true);
    } else if (/Arrow(Right|Down)/.test(event.key)) go(index + 1);
    else if (/Arrow(Left|Up)/.test(event.key)) go(index - 1);
    else if (event.key === "Home") go(0);
    else if (event.key === "End") go(-1);
    else if (/^\p{L}$/u.test(event.key)) {
      const next = PHONE_COUNTRIES.findIndex((item, at) => at !== index && item.name.toLowerCase().startsWith(event.key.toLowerCase()));
      if (next >= 0) go(next);
    }
  };
  return (
    <div
      ref={ref}
      popover="manual"
      role="dialog"
      aria-label="Předvolba země"
      onKeyDown={keys}
      className="fixed inset-auto z-90 m-0 aspect-square w-[min(350px,calc(100vw-20px))] overflow-visible border-0 bg-transparent p-0 text-ink"
    >
      <div className="relative size-full rounded-full bg-ink shadow-[0_0_0_6px_var(--color-lime)]">
        <div ref={wheel} className="absolute inset-0 rounded-full" onPointerLeave={() => !turning.current && setShown(countryOf(current))}>
          {PHONE_COUNTRIES.map((country, index) => {
            const angle = ((FIRST_ANGLE + index * STEP) * Math.PI) / 180;
            return (
              <button
                key={country.id}
                type="button"
                aria-pressed={country.id === (picked ?? current)}
                aria-label={country.code ? `${country.name} +${country.code}` : country.name}
                onClick={() => pick(country, index)}
                onPointerEnter={() => !turning.current && setShown(country)}
                onFocus={() => !turning.current && setShown(country)}
                style={{ left: `${(50 + Math.cos(angle) * 36.5).toFixed(2)}%`, top: `${(50 + Math.sin(angle) * 36.5).toFixed(2)}%` }}
                className={HOLE}
              >
                <Flag id={country.id} className="shadow-[0_0_0_1.5px_var(--color-ink)]"/>
                <span>{country.code ? `+${country.code}` : "jiná"}</span>
              </button>
            );
          })}
        </div>
        <div aria-live="polite" className="pointer-events-none absolute inset-[29.5%] grid place-content-center justify-items-center gap-1 rounded-full bg-lime text-center">
          <b ref={code} className="font-heading text-[clamp(25px,8vw,31px)]/none font-semibold tracking-heading">{shown.code ? `+${shown.code}` : "+ ?"}</b>
          <span className="text-[15px] font-bold">{shown.name}</span>
        </div>
        <i aria-hidden="true" className="absolute top-[82.9%] left-[77.6%] h-3.5 w-[17%] -translate-1/2 rotate-50 rounded-[9px] border-4 border-ink bg-lime"/>
      </div>
    </div>
  );
};
export default PhoneDial;