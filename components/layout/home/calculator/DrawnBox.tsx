import type { FC } from "react";

const TICK = [
  "[stroke-dasharray:1_2] [stroke-dashoffset:1] opacity-0 [transition:stroke-dashoffset_0.28s_ease-out] motion-reduce:transition-none",
  "[input:checked~svg>&]:[stroke-dashoffset:0] [input:checked~svg>&]:opacity-100",
].join(" ");
const DrawnBox: FC<{ className?: string }> = ({ className = "" }) => (
  <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={`pointer-events-none size-7.5 flex-none overflow-visible ${className}`}>
    <path strokeWidth={2.4} d="M4 4H24V24H4Z"/>
    <path pathLength={1} strokeWidth={4} d="M8 14.5L13 19.5L25 5" className={TICK}/>
  </svg>
);
export default DrawnBox;