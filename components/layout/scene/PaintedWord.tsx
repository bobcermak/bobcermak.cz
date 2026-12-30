import type { FC, ReactNode } from "react";

const HEIGHT = 120;
const THICKNESS = HEIGHT * 0.94;
const MIDDLE = HEIGHT * 0.53;
const OVERHANG = 0.18;
type PaintedWordProps = {
  width: number;
  order?: number;
  children: ReactNode;
};
// White stroke of a brush behind a word, the width of the word is in em
const PaintedWord: FC<PaintedWordProps> = ({ width, order = 0, children }) => {
  const length = Math.round((width + OVERHANG) * 100);
  const end = Math.round(THICKNESS * 0.33);
  return (
    <span className="relative ml-[0.2em] mr-[0.05em] inline-block first:ml-[0.12em]">
      <svg
        data-paint
        viewBox={`0 0 ${length} ${HEIGHT}`}
        preserveAspectRatio="none"
        fill="none"
        aria-hidden="true"
        className="absolute top-0 -left-[0.09em] -z-1 h-full w-[calc(100%+0.18em)] max-w-none overflow-visible"
      >
        <path
          pathLength={1}
          d={`M${end} ${MIDDLE + HEIGHT * 0.03}Q${length / 2} ${MIDDLE - HEIGHT * 0.05} ${length - end} ${MIDDLE}`}
          strokeWidth={THICKNESS}
          strokeLinecap="round"
          style={{ animationDelay: `calc(var(--scene) * 0.62 + ${order * 0.18}s)` }}
          className="animate-draw stroke-paper [animation-duration:0.45s] [animation-timing-function:var(--ease-stroke)] motion-reduce:animate-none"
        />
      </svg>
      {children}
    </span>
  );
};
export default PaintedWord;