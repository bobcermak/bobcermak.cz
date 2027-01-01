"use client";

import { useEffect, useRef, type FC } from "react";
import { motionAllowed } from "@/lib/motion/setup";

const DrawnCheck: FC<{ className?: string }> = ({ className = "" }) => {
  const ref = useRef<SVGPathElement>(null);

  useEffect(() => {
    if (!motionAllowed()) return;
    ref.current?.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 420, easing: "ease-in-out", fill: "backwards" });
  }, []);
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={`size-5 overflow-visible ${className}`}>
      <path ref={ref} pathLength={1} d="M4 13L10 19L21 5" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1 2" className="stroke-lime"/>
    </svg>
  );
};
export default DrawnCheck;