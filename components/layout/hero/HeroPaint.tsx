import type { FC } from "react";

const ROLLS = [
  {
    box: "0 0 1440 770",
    width: 300,
    path: "M-160 110L1600 90C1700 250 -200 180 -160 330L1600 310C1700 470 -200 420 -160 560L1600 540C1700 700 -200 620 -160 740L1600 720",
    className: "max-mid:hidden",
  },
  {
    box: "0 0 390 760",
    width: 180,
    path: "M-90 60H480M480 60C480 190 -90 90 -90 210H480C480 340 -90 240 -90 360H480C480 490 -90 390 -90 510H480C480 640 -90 540 -90 690H480",
    className: "mid:hidden",
  },
];
const HeroPaint: FC = () => (
  <div data-paint aria-hidden="true" className="pointer-events-none absolute inset-0 -z-1 animate-clear overflow-hidden bg-paper [animation-duration:var(--scene)] motion-reduce:hidden">
    {ROLLS.map(({ box, width, path, className }) => (
      <svg key={box} viewBox={box} preserveAspectRatio="none" fill="none" strokeLinecap="round" strokeLinejoin="round" className={`size-full ${className}`}>
        <path
          pathLength={1}
          d={path}
          strokeWidth={width}
          className="animate-draw stroke-lime [animation-duration:var(--scene)] [animation-timing-function:var(--ease-stroke)]"
        />
      </svg>
    ))}
  </div>
);
export default HeroPaint;