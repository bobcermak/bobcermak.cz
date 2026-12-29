"use client";

import { useRef, type FC } from "react";
import { useGSAP } from "@gsap/react";
import { startScrollLine } from "@/lib/motion/scrollLine";

const ROOT = [
  "group/line pointer-events-none fixed inset-y-0 right-0.75 z-28 w-7.5 select-none",
  "no-hover:right-0 no-hover:w-5.5 no-hover:opacity-0 no-hover:data-moving:opacity-100",
  "no-hover:[transition:opacity_0.35s] motion-reduce:transition-none",
].join(" ");
const TIP = [
  "group/tip pointer-events-auto absolute top-0 left-0 -mt-10 h-11.5 w-7.5 origin-[50%_88%] cursor-grab touch-none group-data-dragged/line:cursor-grabbing",
  "no-hover:pointer-events-none no-hover:w-5.5 no-hover:group-data-moving/line:pointer-events-auto no-hover:after:absolute no-hover:after:-inset-y-1.5 no-hover:after:right-0 no-hover:after:-left-5.5",
].join(" ");
const PENCIL = [
  "block h-11.5 w-7.5 origin-[50%_88%] overflow-visible stroke-ink [transition:scale_0.3s_cubic-bezier(0.3,1.8,0.5,1)] no-hover:w-5.5",
  "group-hover/line:scale-130 group-data-dragged/line:scale-130 motion-reduce:transition-none",
].join(" ");
const BODY = "fill-ink [transition:fill_0.2s] group-data-lime/tip:fill-lime motion-reduce:transition-none";
const LABEL = [
  "pointer-events-none absolute top-0 right-11 max-w-[46vw] overflow-hidden rounded-[16px_16px_0_16px] bg-ink px-4 py-2.75 text-ellipsis whitespace-nowrap",
  "font-heading text-[17px]/[1.2] font-semibold tracking-[-0.04em] text-paper shadow-[0_0_0_2px_var(--color-lime)]",
  "opacity-0 [transition:opacity_0.16s] group-data-named/line:opacity-100 motion-reduce:transition-none",
].join(" ");
const ScrollLine: FC = () => {
  const rootRef = useRef<HTMLDivElement>(null);
  const drawingRef = useRef<SVGSVGElement>(null);
  const edgeRef = useRef<SVGLinearGradientElement>(null);
  const fillRef = useRef<SVGLinearGradientElement>(null);
  const tipRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useGSAP(() => {
    const [root, tip, label] = [rootRef.current, tipRef.current, labelRef.current];
    const paths = drawingRef.current?.querySelectorAll<SVGPathElement>("path");
    if (!root || !tip || !label || !paths || !fillRef.current || !edgeRef.current) return;
    return startScrollLine({ root, tip, label, paths: [...paths], fill: fillRef.current, edge: edgeRef.current });
  }, []);
  return (
    <div ref={rootRef} data-scroll-line hidden aria-hidden="true" className={ROOT}>
      <svg
        ref={drawingRef}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="pointer-events-none absolute inset-0 size-full overflow-visible"
      >
        <defs>
          <linearGradient ref={edgeRef} id="scroll-line-edge" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="1000"/>
          <linearGradient ref={fillRef} id="scroll-line-fill" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="1000"/>
        </defs>
        <path stroke="url(#scroll-line-edge)" strokeWidth={12}/>
        <path stroke="url(#scroll-line-fill)" strokeWidth={6.5}/>
      </svg>
      <div ref={tipRef} data-line-tip className={TIP}>
        <svg viewBox="0 0 30 46" strokeWidth={2.6} strokeLinejoin="round" className={PENCIL}>
          <path strokeWidth={8} d="M7 2H23V29L15 44L7 29Z" className="stroke-(--under,transparent)"/>
          <path d="M7 2H23V29L15 44L7 29Z" className={BODY}/>
          <path d="M7 29H23L15 44Z" className="fill-paper"/>
          <path d="M12 38.5H18L15 44Z" className={BODY}/>
          <path d="M7 9H23" className="stroke-lime [transition:stroke_0.2s] group-data-lime/tip:stroke-ink motion-reduce:transition-none"/>
        </svg>
      </div>
      <span ref={labelRef} data-line-label className={LABEL}/>
    </div>
  );
};
export default ScrollLine;