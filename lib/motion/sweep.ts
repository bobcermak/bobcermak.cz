import { createWaitingLine } from "./waitingLine";

const EASING = "cubic-bezier(.3,.1,.6,.95)";
const TILTS = [-1, 0.9, -0.8, 0.9];
const COVER = { from: -101, to: 0, duration: 290, gap: 160 };
const REVEAL = { from: 0, to: 101, duration: 300, gap: 150 };
const LATE_MS = 400;
type Move = typeof COVER;
const total = ({ duration, gap }: Move) => duration + (TILTS.length - 1) * gap;
// Paint strokes over the whole screen, every other one comes from the opposite side
export const createSweep = (stage: HTMLElement) => {
  const strokes = [...stage.querySelectorAll("[data-stroke]")];
  const line = createWaitingLine(stage.querySelector<SVGSVGElement>("[data-waiting-line]")!);
  let animations: Animation[] = [];
  // A stopped clock of animations must never keep the page covered, so time decides as well
  const ended = (longest: number) =>
    Promise.race([
      Promise.all(animations.map((animation) => animation.finished)).catch(() => {}),
      new Promise((resolve) => window.setTimeout(resolve, longest + LATE_MS)),
    ]);
  const clear = () => {
    line.stop();
    stage.hidden = true;
    animations.forEach((animation) => animation.cancel());
    animations = [];
  };
  const run = (move: Move) => {
    const previous = animations;
    stage.hidden = false;
    animations = strokes.map((stroke, index) => {
      const at = (share: number) => `translate3d(${index % 2 ? -share : share}%, 0, 0) rotate(${TILTS[index]}deg)`;
      return stroke.animate([{ transform: at(move.from) }, { transform: at(move.to) }], {
        duration: move.duration,
        delay: index * move.gap,
        easing: EASING,
        fill: "both",
      });
    });
    previous.forEach((animation) => animation.cancel());
    return ended(total(move));
  };
  return {
    clear,
    cover: () => run(COVER),
    wait: line.start,
    reveal: () => {
      line.leave();
      return run(REVEAL);
    },
    turnBack: () => {
      animations.forEach((animation) => animation.reverse());
      return ended(total(COVER));
    },
  };
};
export type Sweep = ReturnType<typeof createSweep>;