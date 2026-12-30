import { motionAllowed } from "./setup";

type Sway = { turn: number; x?: number; y?: number; hz: number };
// The sway grows under the cursor and dies out after it leaves, it never snaps back
export const attachSway = (host: HTMLElement, element: HTMLElement | SVGElement, { turn, x = 0, y = 0, hz }: Sway) => {
  if (!motionAllowed()) return () => {};
  let amount = 0;
  let on = 0;
  let phase = 0;
  let last = 0;
  let frame = 0;
  let timer = 0;
  const tick = (now: number) => {
    const step = Math.min(50, now - last) / 1000;
    last = now;
    amount += (on - amount) * (1 - Math.exp(-step * (on ? 9 : 4.5)));
    phase += step * hz * Math.PI * 2;
    if (!on && amount < 0.004) {
      element.style.rotate = element.style.translate = "";
      amount = phase = frame = 0;
      return;
    }
    element.style.rotate = `${(Math.sin(phase) * -turn * amount).toFixed(2)}deg`;
    if (x || y) element.style.translate = `${(Math.sin(phase) * x * amount).toFixed(2)}px ${(Math.abs(Math.sin(phase)) * y * amount).toFixed(2)}px`;
    frame = requestAnimationFrame(tick);
  };
  const go = () => {
    window.clearTimeout(timer);
    on = 1;
    if (!frame) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  };
  const leave = (event: Event) => {
    window.clearTimeout(timer);
    if ((event as PointerEvent).pointerType === "touch") timer = window.setTimeout(() => (on = 0), 420);
    else on = 0;
  };
  host.addEventListener("pointerenter", go);
  host.addEventListener("pointerleave", leave);
  return () => {
    cancelAnimationFrame(frame);
    window.clearTimeout(timer);
    host.removeEventListener("pointerenter", go);
    host.removeEventListener("pointerleave", leave);
  };
};