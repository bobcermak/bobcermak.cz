"use client";

import { useRef, type FC } from "react";
import { useGSAP } from "@gsap/react";
import { startCursor } from "@/lib/motion/cursor";
import { gsap, MOTION_OK, MOUSE } from "@/lib/motion/setup";

const ROOT = [
  "group/cursor pointer-events-none fixed top-0 left-0 m-0 size-0 overflow-visible border-0 bg-transparent p-0 opacity-0",
  "[transition:opacity_0.15s] data-shown:opacity-100 [:root[data-lens]_&]:opacity-0 data-dark:[--main:var(--color-lime)] data-dark:[--point:var(--color-paper)]",
  "[--main:var(--color-ink)] [--point:var(--color-lime)]",
].join(" ");
const CORNER = [
  "absolute top-0 left-0 size-2.75 border-(--main) [transition:opacity_0.15s]",
  "group-data-[cursor=pen]/cursor:opacity-0 group-data-[cursor=cross]/cursor:opacity-0 group-data-[cursor=off]/cursor:opacity-0",
].join(" ");
const CORNERS = ["border-t-3 border-l-3", "border-t-3 border-r-3", "border-r-3 border-b-3", "border-b-3 border-l-3"];
const DOT = "absolute top-0 left-0 size-2 bg-(--main) opacity-0 group-data-[cursor=free]/cursor:opacity-100 group-data-point/cursor:bg-paper group-data-point/cursor:outline-3 group-data-point/cursor:outline-ink group-data-point/cursor:opacity-100";
const PENCIL = [
  "absolute top-0 left-0 size-8.5 max-w-none overflow-visible opacity-0 group-data-[cursor=pen]/cursor:opacity-100",
  "group-data-dark/cursor:[--main:var(--color-ink)]",
].join(" ");
const PENCIL_EDGE = "fill-none stroke-transparent group-data-dark/cursor:stroke-lime";
const CROSS = [
  "absolute top-0 left-0 grid size-18.5 scale-0 place-items-center rounded-[24px_24px_24px_0] bg-lime text-ink",
  "[transition:scale_0.28s_cubic-bezier(0.3,1.5,0.5,1)] group-data-[cursor=cross]/cursor:scale-100",
].join(" ");
const CROSS_LINE = "[stroke-dasharray:1_2] [stroke-dashoffset:1] [transition:stroke-dashoffset_0.3s_0.08s] group-data-[cursor=cross]/cursor:[stroke-dashoffset:0]";
const Cursor: FC = () => {
  const rootRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLElement>(null);
  const pencilRef = useRef<SVGSVGElement>(null);
  const crossRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const [root, dot, pencil, cross] = [rootRef.current, dotRef.current, pencilRef.current, crossRef.current];
    if (!root || !dot || !pencil || !cross) return;
    const corners = [...root.querySelectorAll<HTMLElement>("[data-cursor-corner]")];
    const media = gsap.matchMedia();
    media.add(`${MOUSE} and ${MOTION_OK}`, () => startCursor({ root, corners, dot, pencil, cross }));
    return () => media.revert();
  }, []);
  return (
    <div ref={rootRef} popover="manual" data-cursor="free" aria-hidden="true" className={ROOT}>
      {CORNERS.map((sides) => (
        <i key={sides} data-cursor-corner className={`${CORNER} ${sides}`}/>
      ))}
      <b ref={dotRef} className={DOT}/>
      <svg ref={pencilRef} viewBox="0 0 34 34" className={PENCIL}>
        <path d="M2 32L5 21L24 2L32 10L13 29Z" strokeWidth={4} strokeLinejoin="round" className={PENCIL_EDGE}/>
        <path d="M2 32L5 21L24 2L32 10L13 29Z" className="fill-(--main)"/>
        <path d="M2 32L5 21L13 29Z" className="fill-(--point)"/>
        <path d="M2 32L3.4 27L7 30.6Z" className="fill-(--main)"/>
      </svg>
      <div ref={crossRef} className={CROSS}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3.4} strokeLinecap="round" className="size-8.5">
          <path pathLength={1} d="M4 4L20 20" className={CROSS_LINE}/>
          <path pathLength={1} d="M20 4L4 20" className={CROSS_LINE}/>
        </svg>
      </div>
    </div>
  );
};
export default Cursor;