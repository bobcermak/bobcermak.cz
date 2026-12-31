import { motionAllowed } from "./setup";

const TYING_MS = 1360;
const LOOSENING_MS = 840;
const CHANGE_MS = 120;
const CHANGE_BEFORE_END_MS = 160;
const colorsOf = (element: HTMLElement) => {
  const { backgroundColor, color } = getComputedStyle(element);
  return { backgroundColor, color };
};
// Keeps the calm colours of the button while the worm ties and loosens the cross, even with the mouse on it
export const createKnotColors = (cross: HTMLElement, button: HTMLElement) => {
  let running: Animation | null = null;
  const stop = () => {
    running?.cancel();
    running = null;
  };
  const tie = () => {
    stop();
    if (!motionAllowed()) return;
    const tied = { backgroundColor: "var(--color-dark-3)", color: "var(--color-lime)", borderRadius: "var(--radius-button)" };
    running = cross.animate([{ ...colorsOf(button), borderRadius: tied.borderRadius }, { ...tied, offset: CHANGE_MS / TYING_MS }, tied], TYING_MS);
  };
  const loosen = () => {
    const now = colorsOf(cross);
    stop();
    if (!motionAllowed()) return;
    running = cross.animate([now, colorsOf(button)], { duration: CHANGE_MS, delay: LOOSENING_MS - CHANGE_BEFORE_END_MS, fill: "both" });
  };
  return { tie, loosen, stop };
};