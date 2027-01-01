"use client";

import { useRef, type CSSProperties, type FC } from "react";
import { useGSAP } from "@gsap/react";
import SiteLink from "@/components/buttons/SiteLink";
import { attachLogoSpin } from "@/lib/motion/logoSpin";
import { tintLogo } from "@/lib/motion/logoTint";
import type { HeaderLook } from "@/lib/motion/headerScroll";
import { BC_PATH, BC_STROKE, BC_VIEWBOX, BRAND_NAME, BRAND_SUFFIX } from "@/types/brand";

const DROPS = Array.from({ length: 9 }, (_, index) => 5 + ((index * 7) % 6));
const LOGO = "group/logo isolate flex items-center font-heading font-semibold tracking-[-0.03em] whitespace-nowrap select-none [--paint:var(--color-lime)]";
const IN_MENU = [
  "relative min-h-14.5 gap-3.5 text-[22px]/[1.02] text-paper [transition:color_0.25s]",
  "hover:text-lime",
].join(" ");
const FIXED = [
  "fixed top-4.5 left-side z-50 min-h-14.5 gap-3.5 text-[22px]/[1.02] text-ink max-mid:top-3.5",
  "[transition:color_0.62s_var(--ease-studio),opacity_0.25s,visibility_0.25s] motion-reduce:transition-none data-hidden:invisible data-hidden:opacity-0",
  "over-lime:[--paint:var(--color-paper)] over-dark:text-paper",
].join(" ");
const NAME = [
  "[clip-path:inset(-10px)] motion-reduce:transition-none",
  "[transition:translate_0.45s_var(--ease-studio),opacity_0.25s,clip-path_0.45s_var(--ease-studio),background-color_0.62s_var(--ease-studio)]",
  "group-data-compact/logo:rounded-[14px_14px_14px_0] group-data-compact/logo:bg-paper group-data-compact/logo:px-3.5 group-data-compact/logo:py-2",
  "over-dark:group-data-compact/logo:bg-ink",
  "group-[[data-compact]:not(:hover)]/logo:pointer-events-none group-[[data-compact]:not(:hover)]/logo:-translate-x-6.5",
  "group-[[data-compact]:not(:hover)]/logo:opacity-0 group-[[data-compact]:not(:hover)]/logo:[clip-path:inset(-10px_100%_-10px_-10px)]",
].join(" ");
const DRAWN = "animate-mark max-mid:[animation-duration:0.7s] motion-reduce:animate-none";
const INTRO = {
  name: { className: "animate-pop motion-reduce:animate-none", start: 0.2 },
  suffix: { className: "animate-slide motion-reduce:animate-none", start: 0.8 },
};
const LETTER_GAP = 0.055;
const SIZE = "size-12.5 max-mid:size-11";
const introStyle = (part: keyof typeof INTRO, index: number) =>
  ({ animationDelay: `${INTRO[part].start + index * LETTER_GAP}s`, "--tilt": `${((index * 37) % 60) - 30}deg` }) as CSSProperties;
type LettersProps = { text: string; part: keyof typeof INTRO; animated: boolean };
const Letters: FC<LettersProps> = ({ text, part, animated }) =>
  [...text].map((letter, index) => (
    <span
      key={index}
      data-logo={part}
      style={animated ? introStyle(part, index) : undefined}
      className={`inline-block whitespace-pre ${animated ? INTRO[part].className : ""}`}
    >
      {letter}
    </span>
  ));
type LogoProps = {
  inMenu?: boolean;
  surface?: HeaderLook["surface"];
  compact?: boolean;
  hidden?: boolean;
};
const Logo: FC<LogoProps> = ({ inMenu = false, surface = "light", compact = false, hidden = false }) => {
  const rootRef = useRef<HTMLAnchorElement>(null);

  useGSAP(() => {
    if (rootRef.current) return attachLogoSpin(rootRef.current, !inMenu);
  }, [inMenu]);
  const dark = surface === "dark";
  const shownDark = useRef(dark);
  useGSAP(() => {
    if (!rootRef.current || shownDark.current === dark) return;
    shownDark.current = dark;
    return tintLogo(rootRef.current, dark);
  }, { dependencies: [dark], revertOnUpdate: true });
  return (
    <SiteLink
      ref={rootRef}
      href="/"
      aria-label={`${BRAND_NAME} ${BRAND_SUFFIX}, úvodní stránka`}
      data-compact={compact || undefined}
      data-hidden={hidden || undefined}
      className={`${LOGO} ${inMenu ? IN_MENU : FIXED}`}
    >
      <svg
        viewBox={BC_VIEWBOX}
        data-logo="mark"
        fill="none"
        stroke="currentColor"
        strokeWidth={BC_STROKE}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className={`flex-none overflow-visible ${SIZE} ${inMenu ? "" : "text-ink over-dark:text-lime"}`}
      >
        {!inMenu && (
          <path
            d={BC_PATH}
            strokeWidth={BC_STROKE + 18}
            data-logo="halo"
            className="stroke-paper opacity-0 [transition:opacity_0.25s,stroke_0.62s] group-data-compact/logo:opacity-100 over-dark:stroke-ink motion-reduce:transition-none"
          />
        )}
        <path d={BC_PATH} pathLength={1} data-logo="line" className={inMenu ? undefined : DRAWN}/>
      </svg>
      <span aria-hidden="true" className={`absolute top-1/2 left-0 -z-1 -translate-y-1/2 ${SIZE}`}>
        <svg viewBox={BC_VIEWBOX} fill="none" strokeLinecap="round" strokeLinejoin="round" className="size-full overflow-visible">
          <path d={BC_PATH} pathLength={1} strokeWidth={34} data-logo="paint" className="stroke-(--paint) opacity-0"/>
        </svg>
        {DROPS.map((size, index) => (
          <i
            key={index}
            data-logo="drop"
            style={{ width: size, height: size, margin: -size / 2 }}
            className="absolute top-1/2 left-1/2 transform-[scale(0)] rounded-[50%_50%_50%_0] bg-(--paint)"
          />
        ))}
      </span>
      <span aria-hidden="true" className={NAME}>
        <Letters text={BRAND_NAME} part="name" animated={!inMenu}/>
        <small className="mt-[0.22em] block font-text text-[0.74em]/[1.1] font-medium tracking-normal">
          <Letters text={BRAND_SUFFIX} part="suffix" animated={!inMenu}/>
        </small>
      </span>
    </SiteLink>
  );
};
export default Logo;