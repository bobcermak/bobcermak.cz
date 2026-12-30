import type { FC } from "react";
import { BARS, DRAWING_BOX, WINDOW_BAR, WINDOW_DOTS, WINDOW_EDGE } from "./windowDrawing";

const LINE = "animate-draw [animation-duration:0.7s] [animation-timing-function:var(--ease-stroke)] motion-reduce:animate-none";
const HeroDrawing: FC = () => (
  <svg
    viewBox={`0 0 ${DRAWING_BOX.width} ${DRAWING_BOX.height}`}
    fill="none"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className="size-full max-w-none overflow-visible stroke-ink"
  >
    <path d={WINDOW_EDGE} stroke="none" className="animate-appear fill-paper [animation-delay:calc(var(--scene)*0.75)] motion-reduce:animate-none"/>
    <path
      d={BARS}
      strokeWidth={6}
      className="animate-rise fill-lime [--rise:18px] [animation-delay:calc(var(--scene)*0.9)] [animation-duration:0.4s] [animation-timing-function:cubic-bezier(0.215,0.61,0.355,1)] motion-reduce:animate-none"
    />
    <path pathLength={1} d={`${WINDOW_EDGE}${WINDOW_BAR}`} strokeWidth={7} className={`${LINE} [animation-delay:calc(var(--scene)*0.5)]`}/>
    <path pathLength={1} d={WINDOW_DOTS} strokeWidth={10} className={`${LINE} [animation-delay:calc(var(--scene)*0.5+0.12s)]`}/>
    <path pathLength={1} d="M48 98H250" strokeWidth={16} className={`${LINE} [animation-delay:calc(var(--scene)*0.5+0.24s)]`}/>
  </svg>
);
export default HeroDrawing;