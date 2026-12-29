import type { FC } from "react";

const TURNS = 6;
const POINTS = 32;
const SIZES = [
  { width: 1440, height: 900, className: "max-mid:hidden" },
  { width: 390, height: 844, className: "mid:hidden" },
];
// Spiral that starts right of the middle and grows until it covers the whole screen
const spiral = (width: number, height: number) => {
  const step = (Math.hypot(width, height) * 0.86) / TURNS;
  const points = Array.from({ length: TURNS * POINTS + 1 }, (_, index) => {
    const angle = (index / POINTS) * Math.PI * 2;
    const radius = (step * index) / POINTS;
    return `${Math.round(width * 0.72 + Math.cos(angle) * radius)} ${Math.round(height * 0.42 + Math.sin(angle) * radius)}`;
  });
  return { path: `M${points.join("L")}`, thickness: Math.round(step * 1.5) };
};
const PaintFlood: FC = () => (
  <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-1 animate-clear overflow-hidden bg-paper motion-reduce:hidden">
    {SIZES.map(({ width, height, className }) => {
      const { path, thickness } = spiral(width, height);
      return (
        <svg
          key={width}
          viewBox={`0 0 ${width} ${height}`}
          preserveAspectRatio="xMidYMid slice"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={`size-full ${className}`}
        >
          <path
            pathLength={1}
            d={path}
            strokeWidth={thickness}
            className="animate-draw stroke-lime [animation-duration:1.1s] [animation-timing-function:cubic-bezier(0.455,0.03,0.515,0.955)]"
          />
        </svg>
      );
    })}
  </div>
);
export default PaintFlood;