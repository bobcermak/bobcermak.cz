"use client";

import { useRef, type FC } from "react";
import { useGSAP } from "@gsap/react";
import { driftWithScroll } from "@/lib/motion/heroStage";
import { startLens } from "@/lib/motion/heroLens";
import { gsap, MOTION_OK } from "@/lib/motion/setup";
import HeroBlueprint, { type HeroResult } from "./HeroBlueprint";

const PLACED = "pointer-events-none invisible absolute top-0 left-0";
const HeroLens: FC<{ discount: boolean; result?: HeroResult }> = ({ discount, result }) => {
  const glassRef = useRef<HTMLDivElement>(null);
  const holderRef = useRef<HTMLDivElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const rimRef = useRef<SVGSVGElement>(null);

  useGSAP(() => {
    const [glass, holder, copy, rim] = [glassRef.current, holderRef.current, copyRef.current, rimRef.current];
    const hero = glass?.closest<HTMLElement>("[data-hero]");
    if (!hero || !glass || !holder || !copy || !rim) return;
    const media = gsap.matchMedia();
    media.add({ moves: MOTION_OK, always: "all" }, ({ conditions }) => {
      const stopLens = startLens({ hero, glass, holder, copy, rim }, !!conditions?.moves);
      const stopDrift = driftWithScroll(hero, copy);
      return () => {
        stopLens();
        stopDrift();
      };
    });
    return () => media.revert();
  }, []);
  return (
    <>
      <div ref={glassRef} data-glass aria-hidden="true" inert className={`${PLACED} z-2 overflow-hidden rounded-full`}>
        <div ref={holderRef} className="absolute top-0 left-0">
          <HeroBlueprint ref={copyRef} discount={discount} result={result}/>
        </div>
      </div>
      <svg ref={rimRef} viewBox="-150 -150 330 330" fill="none" strokeLinecap="round" aria-hidden="true" className={`${PLACED} z-3 max-w-none`}>
        <path d="M97 97L148 148" strokeWidth={34} className="stroke-lime"/>
        <circle r={112} strokeWidth={7} className="stroke-lime"/>
        <path data-handle d="M80 80L148 148" strokeWidth={24} className="stroke-ink"/>
        <circle r={104} strokeWidth={13} className="stroke-ink"/>
        <path d="M-95 -42A104 104 0 0 1 -42 -95" strokeWidth={4} className="stroke-paper"/>
      </svg>
    </>
  );
};
export default HeroLens;