"use client";

import { memo, useEffect, useRef, type FC } from "react";
import { motionAllowed } from "@/lib/motion/setup";
import { CALL_WINDOWS, type CallWindow } from "@/types/inquiry";

const ICONS: Record<CallWindow, string> = {
  odpoledne: "M24 15A9 9 0 1 0 24 33A9 9 0 1 0 24 15M24 3V7M24 41V45M3 24H7M41 24H45M9 9L12 12M36 36L39 39M39 9L36 12M12 36L9 39",
  vecer: "M20 7A18 18 0 1 0 41 28A14 14 0 0 1 20 7M34 7V15M30 11H38",
  kdykoliv: "M24 6A18 18 0 1 0 24 42A18 18 0 1 0 24 6M24 14V24L31 29",
};
const CHOICE = [
  "relative isolate grid cursor-pointer overflow-hidden justify-items-center gap-0.5 rounded-[17px_17px_17px_0] border-2 border-[#8b9182] px-1 pt-2.75 pb-2.5 text-center",
  "[transition:color_0.25s,border-color_0.25s,rotate_0.4s_var(--ease-jump)] hover:rotate-2 hover:border-lime motion-reduce:transition-none",
  "before:absolute before:inset-0 before:-z-1 before:bg-lime before:[clip-path:circle(0_at_50%_32%)] before:[transition:clip-path_0.42s_cubic-bezier(0.5,0,0.2,1)]",
  "has-checked:before:[clip-path:circle(100%_at_50%_32%)] motion-reduce:before:transition-none",
  "has-checked:-rotate-2 has-checked:border-lime has-checked:text-ink has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-paper",
].join(" ");
const draw = (icon: Element | null, delay = 0) => {
  if (!motionAllowed()) return;
  icon?.animate([{ strokeDasharray: "1 2", strokeDashoffset: 1 }, { strokeDasharray: "1 2", strokeDashoffset: 0 }], {
    duration: 620,
    delay,
    easing: "cubic-bezier(.5,0,.2,1)",
    fill: "backwards",
  });
};
// Opens under the field once it holds a phone number
const CallWindowPicker: FC<{ open: boolean; value: CallWindow; onChange: (next: CallWindow) => void }> = ({ open, value, onChange }) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) ref.current?.querySelectorAll("path").forEach((icon, index) => draw(icon, 160 + index * 110));
  }, [open]);
  return (
    <div
      ref={ref}
      inert={!open}
      className={`mt-4.5 grid transition-[grid-template-rows,visibility] duration-420 ease-studio motion-reduce:transition-none ${open ? "grid-rows-[1fr]" : "invisible grid-rows-[0fr]"}`}
    >
      <div className={`min-h-0 min-w-0 overflow-hidden ${open ? "-m-1.25 p-1.25" : ""}`}>
        <fieldset className="-mt-1.25 min-w-0">
          <legend className="mb-3 text-[18px]/[1.5] font-bold">Kdy se vám ve všední den hodí zavolat?</legend>
          <div className="grid grid-cols-3 gap-2">
            {CALL_WINDOWS.map(({ id, label, hours }) => (
              <label key={id} className={CHOICE}>
                <input
                  type="radio"
                  name="callWindow"
                  value={id}
                  checked={value === id}
                  onChange={(event) => {
                    onChange(id);
                    draw(event.target.parentElement!.querySelector("path"));
                  }}
                  className="absolute inset-0 cursor-pointer opacity-0"
                />
                <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="size-8.5 overflow-visible">
                  <path pathLength={1} d={ICONS[id]}/>
                </svg>
                <b className="text-[18px] font-black max-[420px]:text-[16px]">{label}</b>
                <small className="text-[15px] font-medium max-[420px]:text-[14px]">{hours}</small>
              </label>
            ))}
          </div>
        </fieldset>
      </div>
    </div>
  );
};
export default memo(CallWindowPicker);