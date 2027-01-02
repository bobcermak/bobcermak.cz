"use client";

import { useRef, type FC } from "react";
import { useRouter } from "next/navigation";
import { useGSAP } from "@gsap/react";
import { STROKES, STROKE_VIEWBOX } from "@/lib/motion/brushStrokes";
import { startPageTransition } from "@/lib/motion/pageTransition";
import { createSweep } from "@/lib/motion/sweep";

const STROKE = [
  "absolute -left-[56vh] h-[35%] w-[calc(100vw+112vh)] fill-lime will-change-transform",
  "nth-1:-top-[5%] nth-2:top-[20%] nth-3:top-[45%] nth-4:top-[70%]",
].join(" ");
const PageTransition: FC = () => {
  const router = useRouter();
  const stageRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    if (!stageRef.current) return;
    return startPageTransition(createSweep(stageRef.current), {
      prefetch: (href) => router.prefetch(href),
      push: (href) => router.push(href, { scroll: false }),
      stay: () => router.replace(window.location.href, { scroll: false }),
    });
  }, [router]);
  return (
    <div ref={stageRef} data-sweep hidden aria-hidden="true" className="pointer-events-none fixed inset-0 z-110 overflow-hidden">
      {STROKES.map((path) => (
        <div key={path} data-stroke className={STROKE}>
          <svg viewBox={STROKE_VIEWBOX} preserveAspectRatio="none" className="size-full">
            <path fillRule="evenodd" d={path}/>
          </svg>
        </div>
      ))}
      <svg data-waiting-line className="absolute inset-0 size-full fill-none stroke-ink [stroke-linecap:round] [stroke-linejoin:round]">
        <path/>
        <path/>
      </svg>
    </div>
  );
};
export default PageTransition;