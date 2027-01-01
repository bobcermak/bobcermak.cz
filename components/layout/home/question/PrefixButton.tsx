"use client";

import { useEffect, useLayoutEffect, useRef, type FC, type RefObject } from "react";
import { motionAllowed } from "@/lib/motion/setup";
import { OTHER_CODES, OTHER_COUNTRY, type PhoneCountry } from "@/lib/phone";
import Flag from "./Flag";

const BUTTON = [
  "group/prefix flex min-h-14 flex-none cursor-pointer items-center gap-2 overflow-hidden rounded-[16px_16px_16px_0] bg-paper px-3.25 text-[18px] font-bold text-ink max-tablet:min-h-12.5 max-tablet:px-2.75",
  "[transition:background-color_0.25s,color_0.25s,border-radius_0.4s_var(--ease-studio)] motion-reduce:transition-none",
  "hover:rounded-[16px_16px_0_16px] hover:bg-lime aria-expanded:bg-lime",
].join(" ");
const CHIP = [
  "grid h-5 w-7.5 flex-none place-items-center overflow-hidden rounded-[5px_5px_5px_0] bg-lime text-[14px]/none font-extrabold",
  "group-hover/prefix:bg-ink group-hover/prefix:text-paper group-aria-expanded/prefix:bg-ink group-aria-expanded/prefix:text-paper",
].join(" ");

type PrefixButtonProps = {
  ref: RefObject<HTMLButtonElement | null>;
  country: PhoneCountry;
  otherCode: string;
  open: boolean;
  onToggle: (element: HTMLElement) => void;
};
// The country code rolls in with the first digits and its flag turns over when the country changes
const PrefixButton: FC<PrefixButtonProps> = ({ ref, country, otherCode, open, onToggle }) => {
  const named = country.id === OTHER_COUNTRY ? OTHER_CODES[otherCode] : undefined;
  const code = named ? otherCode : country.code;
  const look = `${country.id}${named?.short ?? ""}`;
  const last = useRef(look);

  useLayoutEffect(() => {
    const button = ref.current;
    if (!button || !motionAllowed()) return;
    const width = `${button.offsetWidth}px`;
    button.animate(
      [
        { opacity: 0, transform: "rotate(-40deg) scale(.4)" },
        { opacity: 1, transform: "rotate(5deg) scale(1.08)", offset: 0.7 },
        { transform: "none" },
      ],
      { duration: 460, easing: "cubic-bezier(.3,.8,.4,1)" }
    );
    button.animate([{ width: "0px", paddingInline: "0px" }, { width }], { duration: 180, easing: "cubic-bezier(.2,.8,.3,1)" });
  }, [ref]);
  useEffect(() => {
    if (last.current === look) return;
    last.current = look;
    if (!motionAllowed()) return;
    ref.current?.firstElementChild?.animate(
      [{ transform: "rotateY(180deg) scale(.6)" }, { transform: "rotateY(-24deg) scale(1.2)", offset: 0.6 }, { transform: "none" }],
      { duration: 520, easing: "ease-out" }
    );
    ref.current?.querySelectorAll("[data-digit]").forEach((digit, index) =>
      digit.animate([{ translate: `0 ${index % 2 ? -22 : 22}px`, opacity: 0 }, { translate: "0 0", opacity: 1 }], {
        duration: 420,
        delay: 60 + index * 60,
        easing: "cubic-bezier(.3,1.7,.5,1)",
        fill: "backwards",
      })
    );
  }, [look, ref]);
  return (
    <button
      ref={ref}
      type="button"
      data-cursor-point
      aria-haspopup="dialog"
      aria-expanded={open}
      aria-label={`Předvolba ${named?.name ?? country.name}${code ? ` +${code}` : ""}, změnit`}
      title={named?.name ?? country.name}
      onClick={(event) => onToggle(event.currentTarget)}
      className={BUTTON}
    >
      {named ? <span className={CHIP}>{named.short}</span> : <Flag id={country.id}/>}
      {country.code && <span>{[...`+${country.code}`].map((digit, index) => <span key={index} data-digit className="inline-block">{digit}</span>)}</span>}
      <svg
        viewBox="0 0 12 8"
        fill="none"
        stroke="currentColor"
        strokeWidth={2.6}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className={`h-2 w-3 flex-none [transition:rotate_0.4s_var(--ease-jump)] group-aria-expanded/prefix:rotate-180 motion-reduce:transition-none ${country.code ? "" : "max-tablet:hidden"}`}
      >
        <path d="M2 2L6 6L10 2"/>
      </svg>
    </button>
  );
};
export default PrefixButton;