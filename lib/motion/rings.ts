import { gsap, motionAllowed } from "./setup";

const centerOf = (element: HTMLElement) => {
  const box = element.getBoundingClientRect();
  return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
};
const CLOSE_DELAY = 0.24;
const circle = (radius: number, { x, y }: { x: number; y: number }) => `circle(${radius}px at ${x}px ${y}px)`;
// Opens the layers as circles growing from the button one after another and closes them back into it
export const createRings = (layers: HTMLElement[]) => {
  const fullCircle = (button: HTMLElement) => {
    const center = centerOf(button);
    const width = Math.max(center.x, window.innerWidth - center.x);
    const height = Math.max(center.y, window.innerHeight - center.y);
    return circle(Math.hypot(width, height) * 1.15, center);
  };
  const stop = () => gsap.killTweensOf(layers);
  const open = (button: HTMLElement) => {
    stop();
    if (!motionAllowed()) return void gsap.set(layers, { clipPath: "none" });
    layers.forEach((layer, index) => {
      if (!layer.style.clipPath || layer.style.clipPath === "none") layer.style.clipPath = circle(0, centerOf(button));
      gsap.to(layer, {
        clipPath: fullCircle(button),
        duration: 1,
        delay: index * 0.115 + (index === layers.length - 1 ? 0.03 : 0),
        ease: "ring",
        onComplete: () => void gsap.set(layer, { clipPath: "none" }),
      });
    });
  };
  const close = (button: HTMLElement, onClosed: () => void) => {
    stop();
    const finish = () => {
      layers.forEach((layer) => (layer.style.clipPath = ""));
      onClosed();
    };
    if (!motionAllowed()) return finish();
    [...layers].reverse().forEach((layer, index) => {
      if (layer.style.clipPath === "none") layer.style.clipPath = fullCircle(button);
      gsap.to(layer, {
        clipPath: circle(0, centerOf(button)),
        duration: 0.52,
        delay: CLOSE_DELAY + index * 0.07,
        ease: "studio",
        onComplete: index === layers.length - 1 ? finish : undefined,
      });
    });
  };
  return { open, close, destroy: stop };
};