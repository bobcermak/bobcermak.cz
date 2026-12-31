import { gsap, motionAllowed } from "./setup";

// Counts a number up or down inside an element, with reduced motion it only changes
export const countTo = (value: number, from: number, show: (value: number) => void, duration = 0.4, ease = "power2.out") => {
  if (!motionAllowed()) return void show(value);
  const state = { value: from };
  return gsap.to(state, { value, duration, ease, onUpdate: () => show(Math.round(state.value)) });
};