import { gsap, motionAllowed, MOUSE } from "./setup";

const REACH = 46;
type Magnet = { button: HTMLElement; icon: HTMLElement | null; limit: number; near: boolean };
const magnets = new Set<Magnet>();
const canPull = () => window.matchMedia(MOUSE).matches && motionAllowed();
const isPlaying = (button: HTMLElement) => button.getAnimations().some(({ playState }) => playState === "running");
const moveTo = (magnet: Magnet, x: number, y: number, settle = false) => {
  const how = settle
    ? { duration: 0.7, ease: "elastic.out(1,.45)", clearProps: "transform", overwrite: true }
    : { duration: 0.3, ease: "power2.out", overwrite: true };
  gsap.to(magnet.button, { x, y, ...how });
  if (magnet.icon) gsap.to(magnet.icon, { x: x * 0.28, y: y * 0.28, ...how });
};
const pull = (event: PointerEvent) => {
  if (event.pointerType === "touch" || !canPull()) return;
  magnets.forEach((magnet) => {
    if (isPlaying(magnet.button)) return;
    const box = magnet.button.getBoundingClientRect();
    const byX = event.clientX - box.left - box.width / 2 + Number(gsap.getProperty(magnet.button, "x"));
    const byY = event.clientY - box.top - box.height / 2 + Number(gsap.getProperty(magnet.button, "y"));
    const near = box.width > 0 && Math.abs(byX) < box.width / 2 + REACH && Math.abs(byY) < box.height / 2 + REACH;
    const clamp = gsap.utils.clamp(-magnet.limit, magnet.limit);
    if (near) moveTo(magnet, clamp(byX * 0.2), clamp(byY * 0.3));
    else if (magnet.near) moveTo(magnet, 0, 0, true);
    magnet.near = near;
  });
};
// Lets the button lean towards a mouse that comes close, one listener serves every button
export const attachMagnet = (button: HTMLElement, icon: HTMLElement | null, limit = 9) => {
  const magnet: Magnet = { button, icon, limit, near: false };
  if (!magnets.size) window.addEventListener("pointermove", pull, { passive: true });
  magnets.add(magnet);
  return () => {
    magnets.delete(magnet);
    if (!magnets.size) window.removeEventListener("pointermove", pull);
    gsap.killTweensOf([button, icon].filter(Boolean));
  };
};