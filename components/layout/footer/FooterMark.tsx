"use client";

import { useEffect, useRef, type FC } from "react";
import { MARK_DRAWN } from "@/lib/motion/markStroke";
import { playOnView } from "@/lib/motion/playOnView";
import { BC_PATH, BC_STROKE } from "@/types/brand";

const FooterMark: FC = () => {
  const rootRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);

  useEffect(() => {
    if (!rootRef.current || !pathRef.current) return;
    return playOnView(rootRef.current, {
      element: pathRef.current,
      threshold: 0.35,
      keyframes: [{ ...MARK_DRAWN[0], opacity: 0 }, { opacity: 1, offset: 0.0001 }, ...MARK_DRAWN.slice(1, -1), { ...MARK_DRAWN[3], opacity: 1 }],
      timing: { duration: 2300, easing: "cubic-bezier(.5,0,.2,1)" },
    });
  }, []);
  return (
    <div ref={rootRef} data-footer-mark aria-hidden="true" className="flex-[0_1_640px] max-mid:w-full max-mid:flex-none">
      <svg viewBox="2 7 96 90" fill="none" strokeLinecap="round" strokeLinejoin="round" className="h-auto w-full overflow-visible stroke-lime">
        <path ref={pathRef} pathLength={1} d={BC_PATH} strokeWidth={BC_STROKE}/>
      </svg>
    </div>
  );
};
export default FooterMark;