import { gsap, motionAllowed } from "./setup";

type Point = [number, number];
const SVG_NS = "http://www.w3.org/2000/svg";
const BODY_LENGTH = 30;
const CURL = "M36 29C50 29 58 13 41 6C28 0 9 6 15.500 15";
const FIRST_STROKE = "M15.500 15C21 23 31 34 43.500 42.500";
const TURN = "M43.500 42.500C52 48 61 41 56 29C52 20 50.500 6.500 43 13.500";
const SECOND_STROKE = "M43 13.500C33 21 22 32 15 45";
const clamp = (value: number) => Math.min(1, Math.max(0, value));
const mix = (from: number, to: number, amount: number) => from + (to - from) * amount;
const smooth = (value: number) => (value < 0.5 ? 2 * value * value : 1 - (-2 * value + 2) ** 2 / 2);
const samplePath = (shape: string): Point[] => {
  const path = document.createElementNS(SVG_NS, "path");
  path.setAttribute("d", shape);
  return Array.from({ length: Math.round(path.getTotalLength()) + 1 }, (_, index) => {
    const point = path.getPointAtLength(index);
    return [point.x, point.y];
  });
};
const outline = (points: [...Point, number][], thinning: number) => {
  if (points.length < 2) return "";
  const last = points.length - 1;
  const left: Point[] = [];
  const right: Point[] = [];
  points.forEach(([x, y], index) => {
    const before = points[Math.max(0, index - 1)];
    const after = points[Math.min(last, index + 1)];
    const length = Math.hypot(after[0] - before[0], after[1] - before[1]) || 1;
    const normalX = -(after[1] - before[1]) / length;
    const normalY = (after[0] - before[0]) / length;
    const width = mix(2.1, 2.5 - 1.35 * (index / last) ** 2, thinning);
    left.push([x + normalX * width, y + normalY * width]);
    right.unshift([x - normalX * width, y - normalY * width]);
  });
  return `M${[...left, ...right].map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join("L")}Z`;
};
// Draws the crawling worm of the menu button and ties it into a cross when the menu opens
export const createWorm = (button: HTMLElement, drawings: SVGSVGElement[]) => {
  const curl = samplePath(CURL);
  const first = samplePath(FIRST_STROKE);
  const turn = samplePath(TURN);
  const second = samplePath(SECOND_STROKE);
  const track = [...curl, ...first.slice(1), ...turn.slice(1), ...second.slice(1)];
  const firstStart = BODY_LENGTH + curl.length - 1;
  const turnStart = firstStart + first.length - 1;
  const turnEnd = turnStart + turn.length - 1;
  const trackEnd = turnEnd + second.length - 1;
  const state = { knot: 0, wave: 0, reach: 0, speed: 0, lean: 0 };
  let hovered = false;
  let pointerY = 0;
  let scrollY = window.scrollY;
  let skip = false;
  let knotting: gsap.core.Tween | null = null;

  const paint = () => {
    const { knot, wave, reach, speed, lean } = state;
    const head = mix(BODY_LENGTH, trackEnd, smooth(clamp(knot / 0.78)));
    const tail = mix(0, firstStart, smooth(clamp((knot - 0.06) / 0.6)));
    const gap = clamp((knot - 0.74) / 0.26);
    const middle = (turnStart + turnEnd) / 2;
    const halfGap = ((turnEnd - turnStart) / 2) * gap;
    const pinned = clamp((head - BODY_LENGTH) / 12);
    const wobble = Math.sin(Math.PI * clamp(knot / 0.85)) * 1.7;
    const height = (4.2 + reach * 1.7 + speed * 2.4) * (1 - pinned * 0.35);
    const pointAt = (position: number): Point => {
      if (position <= BODY_LENGTH) {
        const part = position / BODY_LENGTH;
        const x = mix(10 - reach * 3, 36 + reach * 3 * (1 - pinned), part);
        const y = 29 + Math.sin(position * 0.345 - wave) * height * mix(1, 1 - part * part, pinned);
        return [x, y + part * part * lean * (1 - pinned)];
      }
      const index = Math.min(track.length - 1, position - BODY_LENGTH);
      const from = track[Math.floor(index)];
      const to = track[Math.min(track.length - 1, Math.ceil(index))];
      const ends = clamp((position - BODY_LENGTH) / 6) * clamp((trackEnd - position) / 4);
      const shake = Math.sin(position * 0.5 - wave * 1.5) * wobble * ends;
      return [mix(from[0], to[0], index % 1) + shake * 0.6, mix(from[1], to[1], index % 1) + shake];
    };
    const thinning = clamp((knot - 0.55) / 0.4);
    let shape = "";
    let run: [...Point, number][] = [];
    for (let position = tail; ; position = Math.min(head, position + 1.2)) {
      if (gap && position > middle - halfGap && position < middle + halfGap) {
        shape += outline(run, thinning);
        run = [];
      } else run.push([...pointAt(position), position]);
      if (position >= head) break;
    }
    shape += outline(run, thinning);
    const neck = pointAt(head - 2.2);
    const nose = pointAt(head);
    const angle = Math.atan2(nose[1] - neck[1], nose[0] - neck[0]);
    const flight = clamp((knot - 0.76) / 0.2);
    const distance = 2 + flight * flight * 46;
    const tipX = nose[0] + Math.cos(angle) * distance;
    const tipY = nose[1] + Math.sin(angle) * distance;
    const turnBy = angle * 57.3 + flight * 200;
    drawings.forEach((drawing) => {
      const [body, tip] = drawing.children;
      body.setAttribute("d", shape);
      tip.setAttribute("transform", `translate(${tipX.toFixed(1)} ${tipY.toFixed(1)}) rotate(${turnBy.toFixed(1)})`);
      tip.setAttribute("opacity", String(1 - flight));
    });
  };
  const tick = (_time: number, delta: number) => {
    const elapsed = Math.min(50, delta);
    const scrolled = Math.abs(window.scrollY - scrollY);
    scrollY = window.scrollY;
    state.speed += (Math.min(1, scrolled / 40) - state.speed) * 0.12;
    const moving = !!knotting?.isActive();
    if (!moving && state.knot === 1) return;
    state.reach += ((hovered ? 1 : 0) - state.reach) * 0.14;
    state.lean += ((hovered ? pointerY : 0) - state.lean) * 0.16;
    state.wave += elapsed * (0.0032 + state.reach * 0.0085 + state.speed * 0.014 + (moving ? 0.012 : 0));
    skip = !skip;
    if (moving || state.reach > 0.02 || state.speed > 0.02 || skip) paint();
  };
  const setOpen = (open: boolean) => {
    const knot = open ? 1 : 0;
    knotting?.kill();
    hovered = false;
    if (!motionAllowed()) {
      state.knot = knot;
      return paint();
    }
    const duration = (open ? 1.05 : 0.82) * Math.max(0.35, Math.abs(knot - state.knot));
    knotting = gsap.to(state, { knot, duration, ease: "none", onComplete: paint });
  };
  const enter = () => (hovered = true);
  const leave = () => (hovered = false);
  const follow = (event: PointerEvent) => {
    const box = button.getBoundingClientRect();
    pointerY = Math.max(-11, Math.min(11, (event.clientY - box.top - box.height / 2) * 0.5));
  };
  const media = gsap.matchMedia();
  media.add("(prefers-reduced-motion: no-preference)", () => {
    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  });
  button.addEventListener("pointerenter", enter);
  button.addEventListener("pointerleave", leave);
  button.addEventListener("pointermove", follow, { passive: true });
  paint();
  return {
    setOpen,
    kick: () => (state.speed = 1.6),
    destroy: () => {
      knotting?.kill();
      media.revert();
      button.removeEventListener("pointerenter", enter);
      button.removeEventListener("pointerleave", leave);
      button.removeEventListener("pointermove", follow);
    },
  };
};