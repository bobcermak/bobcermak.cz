import type { FC } from "react";

const LINE = "M-10 16C26 6 70 9 112 19C72 29 30 33 -9 45C30 39 76 40 112 50C70 60 28 61 -9 75C30 68 72 69 111 80C72 89 34 91 -10 99";
const PATH = [
  "[stroke-dasharray:1_2] [stroke-dashoffset:1.05] [transition:stroke-dashoffset_0.5s_cubic-bezier(0.5,0,0.25,1)] motion-reduce:transition-none",
  "lively-in:[stroke-dashoffset:0] [:has(>input:checked)>svg>&]:[stroke-dashoffset:0] [[aria-current]>svg>&]:[stroke-dashoffset:0]",
].join(" ");
// The brush that paints an option on hover, stays when it is chosen and runs back when it is not
const Scribble: FC = () => (
  <svg viewBox="0 0 100 100" preserveAspectRatio="none" fill="none" aria-hidden="true" className="pointer-events-none absolute inset-0 -z-1 size-full stroke-lime">
    <path pathLength={1} d={LINE} strokeWidth={30} strokeLinecap="round" strokeLinejoin="round" className={PATH}/>
  </svg>
);
export default Scribble;