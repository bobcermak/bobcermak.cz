import type { FC } from "react";
import DigitsMotion from "./DigitsMotion";

const DIGITS = [
  "M222 56L62 286H334M262 186V400",
  "M600 56C492 56 456 136 456 228S492 400 600 400S744 320 744 228S708 56 600 56Z",
  "M1028 56L868 286H1140M1068 186V400",
];
const CANVAS = { viewBox: "0 0 1200 450", fill: "none", strokeLinecap: "round", strokeLinejoin: "round" } as const;
const NumberDrawing: FC<{ digits?: boolean }> = ({ digits = false }) => (
  <div aria-hidden="true" className="flex w-[min(100%,1180px)] justify-center">
    <div className="relative aspect-[8/3] w-[min(100%,133.33svh)]">
      <svg {...CANVAS} className="absolute size-full overflow-visible">
        <path
          pathLength={1}
          d="M-90 120L1290 70L-90 240L1290 200L-90 380L1290 340"
          strokeWidth={122}
          className="animate-draw stroke-paper [animation-delay:0.25s] [animation-duration:1.1s] motion-reduce:animate-none"
        />
      </svg>
      {digits && (
        <DigitsMotion>
          {DIGITS.map((shape, index) => (
            <svg
              key={shape}
              data-digit
              {...CANVAS}
              className="pointer-events-none absolute size-full overflow-visible will-change-transform"
            >
              <path
                pathLength={1}
                d={shape}
                strokeWidth={84}
                style={{ animationDelay: `${0.45 + index * 0.33}s` }}
                className="animate-draw stroke-ink motion-reduce:animate-none"
              />
            </svg>
          ))}
        </DigitsMotion>
      )}
    </div>
  </div>
);
export default NumberDrawing;