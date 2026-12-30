import { motionAllowed } from "./setup";

const PARTS = ["height", "marginTop", "paddingTop", "borderTopWidth", "opacity"] as const;
// Opens the height and lets the content rise piece by piece, a second click half way turns it back
export const fold = (element: HTMLElement, open: boolean) => {
  const pick = () => {
    const style = getComputedStyle(element);
    return Object.fromEntries(PARTS.map((part) => [part, style[part]]));
  };
  const zero = Object.fromEntries(PARTS.map((part) => [part, part === "opacity" ? "0" : "0px"]));
  const from = element.hidden ? zero : pick();
  element.getAnimations().forEach((animation) => animation.cancel());
  element.inert = !open;
  if (!motionAllowed()) {
    element.hidden = !open;
    return;
  }
  element.hidden = false;
  const animation = element.animate(
    [
      { ...from, overflow: "hidden" },
      { ...(open ? pick() : zero), overflow: "hidden" },
    ],
    { duration: open ? 460 : 320, easing: open ? "cubic-bezier(.3,1.15,.4,1)" : "cubic-bezier(.5,0,.2,1)", fill: open ? "none" : "forwards" }
  );
  animation.onfinish = () => {
    if (!open) element.hidden = true;
    animation.cancel();
  };
  if (!open) return;
  [...element.children].forEach((child, index) =>
    child.animate(
      [
        { opacity: 0, translate: "0 26px", rotate: `${index % 2 ? 2.5 : -2.5}deg` },
        { opacity: 1, translate: "0 0", rotate: "0deg" },
      ],
      { duration: 480, delay: 90 + index * 80, easing: "cubic-bezier(.3,1.5,.5,1)", fill: "backwards" }
    )
  );
};