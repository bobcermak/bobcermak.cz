import type { FC, ReactNode } from "react";

const SHAPES: Record<string, ReactNode> = {};
const rect = (x: number, y: number, width: number, height: number, fill: string) => <rect key={`${x}-${y}`} x={x} y={y} width={width} height={height} fill={fill}/>;
const bands = (first: string, second: string, third: string) => [rect(0, 0, 30, 7, first), rect(0, 7, 30, 6, second), rect(0, 13, 30, 7, third)];
const halves = (top: string, bottom: string) => [rect(0, 0, 30, 10, top), rect(0, 10, 30, 10, bottom)];
Object.assign(SHAPES, {
  cz: [...halves("#fff", "#d7141a"), <path key="wedge" fill="#11457e" d="M0 0L15 10L0 20z"/>],
  sk: [
    ...bands("#fff", "#0b4ea2", "#ee1c25"),
    <path key="shield" fill="#ee1c25" stroke="#fff" strokeWidth={1.5} d="M5 5h9v6q0 4-4.5 6q-4.5-2-4.5-6z"/>,
    <path key="cross" stroke="#fff" strokeWidth={1.6} d="M9.5 6.5v7M7 11h5M7.7 8.7h3.6"/>,
  ],
  pl: halves("#fff", "#dc143c"),
  de: bands("#000", "#d00", "#ffce00"),
  at: bands("#ed2939", "#fff", "#ed2939"),
  hu: bands("#ce2939", "#fff", "#477050"),
  ua: halves("#0057b7", "#ffd700"),
  gb: [
    rect(0, 0, 30, 20, "#012169"),
    <path key="a" stroke="#fff" strokeWidth={4} d="M0 0L30 20M30 0L0 20"/>,
    <path key="b" stroke="#c8102e" strokeWidth={1.6} d="M0 0L30 20M30 0L0 20"/>,
    <path key="c" stroke="#fff" strokeWidth={7} d="M15 0V20M0 10H30"/>,
    <path key="d" stroke="#c8102e" strokeWidth={4} d="M15 0V20M0 10H30"/>,
  ],
  ch: [rect(0, 0, 30, 20, "#da291c"), <path key="cross" stroke="#fff" strokeWidth={4} d="M15 4V16M9 10H21"/>],
  xx: [rect(0, 0, 30, 20, "#c6ff1a"), <path key="plus" stroke="#0b0c0a" strokeWidth={3} d="M15 4V16M9 10H21"/>],
});
const Flag: FC<{ id: string; className?: string }> = ({ id, className = "" }) => (
  <svg data-flag viewBox="0 0 30 20" fill="none" aria-hidden="true" className={`h-5 w-7.5 flex-none overflow-hidden rounded-[5px_5px_5px_0] ${className}`}>{SHAPES[id]}</svg>
);
export default Flag;