import { motionAllowed } from "./setup";

const STIFFNESS = 8.5;
const SMALLEST = 0.03;
// One spring leans the card after the mouse and brings it back
export const tiltCard = (box: HTMLElement, card: HTMLElement) => {
  const goal = { x: 0, y: 0 };
  const at = { x: 0, y: 0, speedX: 0, speedY: 0 };
  let last = 0;
  let frame = 0;
  const step = (now: number) => {
    const part = Math.min(0.05, (now - last) / 1000) / 4;
    last = now;
    for (let index = 0; index < 4; index += 1) {
      at.speedX += (-(STIFFNESS ** 2) * (at.x - goal.x) - 2 * STIFFNESS * at.speedX) * part;
      at.x += at.speedX * part;
      at.speedY += (-(STIFFNESS ** 2) * (at.y - goal.y) - 2 * STIFFNESS * at.speedY) * part;
      at.y += at.speedY * part;
    }
    const still = Math.abs(at.x - goal.x) + Math.abs(at.y - goal.y) < SMALLEST && Math.abs(at.speedX) + Math.abs(at.speedY) < 0.05;
    if (still) Object.assign(at, goal, { speedX: 0, speedY: 0 });
    card.style.transform = at.x || at.y ? `rotateX(${at.x.toFixed(3)}deg) rotateY(${at.y.toFixed(3)}deg)` : "";
    frame = still ? 0 : requestAnimationFrame(step);
  };
  const go = () => {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(step);
  };
  const lean = (event: PointerEvent) => {
    if (event.pointerType === "touch" || !motionAllowed()) return;
    const { left, top, width, height } = box.getBoundingClientRect();
    const share = (value: number) => Math.max(-0.5, Math.min(0.5, value));
    goal.y = share((event.clientX - left) / width - 0.5) * 12;
    goal.x = -share((event.clientY - top) / height - 0.5) * 9;
    go();
  };
  const rest = () => {
    goal.x = goal.y = 0;
    go();
  };
  box.addEventListener("pointermove", lean);
  box.addEventListener("pointerleave", rest);
  return () => {
    cancelAnimationFrame(frame);
    box.removeEventListener("pointermove", lean);
    box.removeEventListener("pointerleave", rest);
    card.style.transform = "";
  };
};