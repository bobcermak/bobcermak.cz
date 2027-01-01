import { MARK_DRAWN } from "./markStroke";
import { motionAllowed } from "./setup";

const TINT_MS = 620;
// The mark is drawn over in its new colour, under it stays the old one, on black only a dim lime because ink would not be seen
export const tintLogo = (logo: HTMLElement, dark: boolean) => {
  const line = logo.querySelector<SVGPathElement>('[data-logo="line"]');
  if (!line || !motionAllowed() || line.getAnimations().some(({ playState }) => playState === "running")) return () => {};
  const old = line.cloneNode() as SVGPathElement;
  old.setAttribute("data-logo", "old");
  old.setAttribute("class", "");
  old.style.stroke = "var(--color-lime)";
  old.style.opacity = dark ? "0.4" : "1";
  line.before(old);
  const run = line.animate(MARK_DRAWN, { duration: TINT_MS, easing: "cubic-bezier(.45,0,.25,1)" });
  const clean = () => old.remove();
  run.finished.then(clean, clean);
  return () => run.cancel();
};