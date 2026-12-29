"use client";

import { useEffect, useRef, type FC } from "react";
import { playOnView } from "@/lib/motion/playOnView";

const FooterWave: FC = () => {
  const waveRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!waveRef.current || !lineRef.current) return;
    return playOnView(waveRef.current, {
      element: lineRef.current,
      threshold: 0.4,
      keyframes: [{ clipPath: "inset(-10px 100% -10px 0)" }, { clipPath: "inset(-10px 0 -10px 0)" }],
      timing: { duration: 1700, delay: 500, easing: "cubic-bezier(.5,0,.2,1)" },
    });
  }, []);
  return (
    <div ref={waveRef} aria-hidden="true" className="-mx-side h-8.5 w-[calc(100%+var(--spacing-side)*2)]">
      <svg
        ref={lineRef}
        viewBox="0 0 1440 40"
        preserveAspectRatio="none"
        fill="none"
        strokeWidth={5}
        strokeLinecap="round"
        className="size-full overflow-visible stroke-lime"
      >
        <path vectorEffect="non-scaling-stroke" d="M0 20C120 -8 240 -8 360 20S600 48 720 20S960 -8 1080 20S1320 48 1440 20"/>
      </svg>
    </div>
  );
};
export default FooterWave;