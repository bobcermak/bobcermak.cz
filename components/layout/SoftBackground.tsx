import type { FC } from "react";

const SPOTS = [
  { rgb: "150 172 232", alpha: 0.56, radius: 30, at: "23vw 15vw" },
  { rgb: "243 204 178", alpha: 0.54, radius: 26, at: "83vw 35vw" },
  { rgb: "206 190 236", alpha: 0.52, radius: 24, at: "47vw 77vw" },
  { rgb: "138 185 143", alpha: 0.45, radius: 19, at: "66vw calc(100% - 12vw)" },
];
const background = SPOTS.map(
  ({ rgb, alpha, radius, at }) => `radial-gradient(circle ${radius}vw at ${at}, rgb(${rgb} / ${alpha}), rgb(${rgb} / 0))`
).join(", ");
const SoftBackground: FC = () => (
  <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 bg-bg" style={{ backgroundImage: background }}/>
);
export default SoftBackground;