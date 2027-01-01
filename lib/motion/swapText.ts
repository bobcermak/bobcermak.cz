import { motionAllowed } from "./setup";

const TIMING = { duration: 420, easing: "cubic-bezier(.3,1.25,.5,1)" };
const CLIP = "inset(-0.16em -0.3em)";
// The old text leaves upwards, the new one rises from below and the width follows, a cut swap starts where it stood
export const swapText = (box: HTMLElement, before: string) => {
  if (!motionAllowed()) return;
  const ghost = document.createElement("span");
  ghost.textContent = before;
  ghost.setAttribute("aria-hidden", "true");
  ghost.style.cssText = "position:absolute;left:0;top:0;white-space:nowrap;pointer-events:none";
  const width = box.offsetWidth;
  box.append(ghost);
  const runs = [
    box.animate([{ width: `${ghost.offsetWidth}px`, clipPath: CLIP }, { width: `${width}px`, clipPath: CLIP }], { ...TIMING, easing: "cubic-bezier(.45,0,.15,1)" }),
    ghost.animate([{ translate: "0 0", opacity: 1 }, { translate: "0 -120%", opacity: 0 }], { ...TIMING, duration: 260, easing: "ease-in", fill: "forwards" }),
    box.firstElementChild!.animate([{ translate: "0 120%" }, { translate: "0 0" }], { ...TIMING, delay: 60, fill: "backwards" }),
  ];
  runs[0].onfinish = () => ghost.remove();
  return () => {
    runs.forEach((run) => run.cancel());
    ghost.remove();
  };
};
export const popIcon = (icon: Element) => {
  if (!motionAllowed()) return;
  icon.animate([{ scale: 0.3, rotate: "-50deg" }, { scale: 1, rotate: "0deg" }], { duration: 420, easing: "cubic-bezier(.3,1.7,.5,1)" });
};