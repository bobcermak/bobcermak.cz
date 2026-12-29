import type Lenis from "lenis";

const ANCHOR_OFFSET = -80;
let instance: Lenis | null = null;
let locks = 0;
const applyLock = () => {
  document.documentElement.style.overflow = locks > 0 ? "hidden" : "";
  if (locks > 0) instance?.stop();
  else instance?.start();
};
export const setLenis = (next: Lenis | null) => {
  instance = next;
  if (locks > 0) next?.stop();
};
export const lockScroll = () => {
  locks += 1;
  applyLock();
};
export const unlockScroll = () => {
  locks = Math.max(0, locks - 1);
  applyLock();
};
export const settleScroll = () => {
  instance?.resize();
  instance?.scrollTo(window.scrollY, { immediate: true, force: true });
};
const topOf = (target: HTMLElement | 0) => (target ? Math.max(0, target.getBoundingClientRect().top + window.scrollY + ANCHOR_OFFSET) : 0);
export const placeScroll = (target: HTMLElement | 0) => {
  window.scrollTo({ top: topOf(target), behavior: "instant" });
  settleScroll();
};
export const moveScroll = (top: number) => {
  if (instance) instance.scrollTo(top, { immediate: true });
  else window.scrollTo({ top, behavior: "instant" });
};
export const scrollToTarget = (target: HTMLElement | 0) => {
  const top = topOf(target);
  if (!instance) return window.scrollTo({ top, behavior: "instant" });
  instance.resize();
  instance.scrollTo(top, {
    duration: Math.min(1.7, 0.8 + Math.abs(top - window.scrollY) / 5200),
    easing: (t) => (t < 0.5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2),
  });
};