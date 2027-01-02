"use client";

import { useCallback, useEffect, useRef, type FC, type PointerEvent } from "react";
import { callPhrase, CALL_TIMES, DAY_NAMES, dayOf } from "@/lib/callSlots";
import { motionAllowed } from "@/lib/motion/setup";

const HANDSET = "M64 32L98 42L108 86L86 104C96 128 112 144 136 154L154 132L198 142L208 176C208 198 190 210 172 208C96 200 40 144 32 68C30 48 44 32 64 32Z";
const RINGING = "M-42 22C-50 38 -50 56 -42 72M-58 14C-70 36 -70 58 -58 80M36 22C44 38 44 56 36 72M52 14C64 36 64 58 52 80";
const RAYS = Array.from({ length: 10 }, (_, index) => {
  const angle = (index * Math.PI) / 5;
  return `M${(Math.cos(angle) * 41).toFixed(1)} ${(Math.sin(angle) * 41).toFixed(1)}L${(Math.cos(angle) * 53).toFixed(1)} ${(Math.sin(angle) * 53).toFixed(1)}`;
}).join("");
const STEPS = CALL_TIMES.length - 1;
const SKY = [
  "relative grid min-h-130 cursor-grab touch-none content-end overflow-hidden select-none active:cursor-grabbing",
  "has-focus-visible:shadow-[inset_0_0_0_5px_var(--color-ink)] max-mid:h-[min(28dvh,240px)] max-mid:min-h-0",
].join(" ");
const sunAt = (step: number) => {
  const angle = (Math.PI * step) / STEPS;
  return [220 - 164 * Math.cos(angle), 216 - 164 * Math.sin(angle)];
};
const handsetAt = (step: number) => {
  const [x, y] = sunAt(step);
  return [x, y + 88 + (216 - y) * 0.36];
};
type Swing = { step: number; goal: number; x: number; y: number; vx: number; vy: number; ring: number; time: number; dragging: boolean };
// Draws the sky of the chosen hour, the sun and the handset hanging from it
const paint = (sky: HTMLElement, swing: Swing) => {
  const part = (name: string) => sky.querySelector<SVGElement>(`[data-part=${name}]`)!;
  const [x, y] = sunAt(swing.step);
  const night = Math.max(0, Math.min(1, (15 + swing.step / 2 - 17.6) / 1.4));
  const mix = (from: number, to: number) => Math.round(from + (to - from) * night);
  sky.style.background = `rgb(${mix(198, 11)} ${mix(255, 12)} ${mix(26, 10)})`;
  sky.style.color = night > 0.5 ? "var(--color-lime)" : "var(--color-ink)";
  part("sun").setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
  part("rays").setAttribute("transform", `rotate(${(swing.time * 24).toFixed(1)})`);
  part("rays").style.opacity = String(1 - night);
  part("disc").style.opacity = night > 0.5 ? "0" : "1";
  part("moon").style.opacity = night > 0.5 ? "1" : "0";
  let horizon = "M-320 372";
  for (let index = -14; index <= 40; index++) horizon += `L${index * 20 - 20} ${(372 + Math.sin(index * 0.75 + swing.time * 1.4) * 6).toFixed(1)}`;
  part("horizon").setAttribute("d", horizon);
  let cord = "";
  for (let index = 0; index <= 100; index++) {
    const along = index / 100;
    const turn = (index / 20) * Math.PI * 2;
    const width = Math.min(1, along * 6, (1 - along) * 6) * 12;
    cord += `${index ? "L" : "M"}${(x + (swing.x - x) * along + Math.cos(turn) * width).toFixed(1)} ${(y + 36 + (swing.y - 2 - y - 36) * along + Math.sin(turn) * width * 0.75).toFixed(1)}`;
  }
  part("cord").setAttribute("d", cord);
  const lean = Math.atan2(swing.x - x, Math.max(20, swing.y - y)) * -57.3;
  const shake = swing.ring > 0 ? Math.sin(swing.time * 62) * 9 * swing.ring : 0;
  part("handset").setAttribute("transform", `translate(${swing.x.toFixed(1)} ${swing.y.toFixed(1)}) rotate(${(lean * 0.8 + shake).toFixed(1)})`);
  part("ringing").style.opacity = swing.ring > 0.12 ? "1" : "0";
};

type SunSkyProps = { date: string; time: string; ring: string; onTime: (next: string) => void };
const SunSky: FC<SunSkyProps> = ({ date, time, ring, onTime }) => {
  const ref = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const step = CALL_TIMES.indexOf(time);
  const swing = useRef<Swing>({ step, goal: step, x: 0, y: 0, vx: 0, vy: 0, ring: 1, time: 0, dragging: false });
  const { day, month, weekday } = dayOf(date);

  useEffect(() => {
    const sky = ref.current!;
    const state = swing.current;
    [state.x, state.y] = handsetAt(state.step);
    paint(sky, state);
    if (!motionAllowed()) return;
    state.step = 0;
    [state.x, state.y] = handsetAt(0);
    let frame = 0;
    let last = performance.now();
    let nextRing = 2.6;
    const move = (now: number) => {
      const passed = Math.min(0.04, Math.max(0, (now - last) / 1000));
      const frames = passed * 60;
      last = now;
      state.time += passed;
      state.step += (state.goal - state.step) * Math.min(1, passed * (state.dragging ? 18 : 3.4));
      const [x, y] = handsetAt(state.step);
      state.vx = (state.vx + (x - state.x) * 0.035 * frames) * 0.955 ** frames;
      state.vy = (state.vy + (y - state.y) * 0.06 * frames) * 0.93 ** frames;
      state.x += state.vx * frames;
      state.y += state.vy * frames;
      state.ring = Math.max(0, state.ring - passed * 0.85);
      if (state.time > nextRing) {
        state.ring = 0.8;
        nextRing = state.time + 4.5;
      }
      paint(sky, state);
      frame = requestAnimationFrame(move);
    };
    frame = requestAnimationFrame(move);
    return () => cancelAnimationFrame(frame);
  }, []);
  useEffect(() => {
    const state = swing.current;
    state.goal = step;
    if (motionAllowed()) return;
    state.step = step;
    [state.x, state.y] = handsetAt(step);
    state.ring = 0;
    paint(ref.current!, state);
  }, [step]);
  useEffect(() => {
    swing.current.ring = 0.7;
  }, [ring]);
  const point = useCallback(
    (event: PointerEvent) => {
      const matrix = ref.current!.querySelector("svg")!.getScreenCTM();
      if (!matrix) return;
      const x = (event.clientX - matrix.e) / matrix.a;
      onTime(CALL_TIMES[Math.round((Math.acos(Math.max(-1, Math.min(1, (220 - x) / 164))) / Math.PI) * STEPS)]);
    },
    [onTime]
  );
  const release = () => {
    swing.current.dragging = false;
    swing.current.ring = 0.6;
  };
  return (
    <div
      ref={ref}
      data-sky
      data-cursor-point
      onPointerDown={(event) => {
        event.preventDefault();
        event.currentTarget.setPointerCapture(event.pointerId);
        swing.current.dragging = true;
        point(event);
        input.current?.focus({ preventScroll: true });
      }}
      onPointerMove={(event) => swing.current.dragging && point(event)}
      onPointerUp={release}
      onPointerCancel={release}
      className={SKY}
    >
      <svg viewBox="0 0 440 470" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="absolute inset-0 size-full max-mid:h-[calc(100%-66px)]">
        <path d="M56 216A164 164 0 0 1 384 216" strokeWidth={4} strokeDasharray="2 14"/>
        <path data-part="horizon" strokeWidth={13}/>
        <path data-part="cord" strokeWidth={4.5}/>
        <g data-part="handset">
          <g transform="rotate(43) scale(.42) translate(-80 -40)">
            <path d={HANDSET} fill="#fff" strokeWidth={16}/>
          </g>
          <path data-part="ringing" strokeWidth={5} d={RINGING}/>
        </g>
        <g data-part="sun">
          <path data-part="rays" strokeWidth={7} d={RAYS}/>
          <circle data-part="disc" r={29} fill="#fff" strokeWidth={8}/>
          <path data-part="moon" fill="currentColor" strokeWidth={7} d="M10 -30A31 31 0 1 0 30 12A25 25 0 0 1 10 -30Z"/>
        </g>
      </svg>
      <p aria-hidden="true" className="pointer-events-none relative pb-6.5 pl-7.5 text-inherit max-mid:pb-2 max-mid:pl-4.5 [&>*]:text-inherit">
        <b className="block font-heading text-[length:clamp(48px,5.6vw,80px)]/none font-semibold tracking-heading tabular-nums max-mid:text-[36px]">{time}</b>
        <span className="mt-1 block text-[19px] font-bold max-mid:text-[16px]">{DAY_NAMES[weekday]} {day}. {month}.</span>
      </p>
      <input
        ref={input}
        type="range"
        min={0}
        max={STEPS}
        step={1}
        value={step}
        aria-label="Hodina hovoru"
        aria-valuetext={callPhrase(date, time)}
        onChange={(event) => onTime(CALL_TIMES[Number(event.target.value)])}
        className="pointer-events-none absolute inset-x-0 bottom-0 h-7.5 w-full opacity-0"
      />
    </div>
  );
};
export default SunSky;