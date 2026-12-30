import { motionAllowed } from "./setup";

const LETTERS_AT_MS = 400;
const LETTER_GAP_MS = 24;
const WORD_GAP_MS = 90;
const LOGO_AT_MS = 380;
const FLIGHT_AT_MS = 520;
const FLIGHT_GAP_MS = 75;
const FLIGHT_MS = 560;
const SWALLOW_GAP_MS = 32;
const SWALLOW_MS = 380;
const SPRING =
  "linear(0, 0.251, 0.465, 0.646, 0.795, 0.916, 1.01, 1.08, 1.13, 1.16, 1.175, 1.176, 1.166, 1.148, 1.124, 1.097, 1.069, 1.043, 1.021, 1.006, 1)";
const wayTo = (mouth: HTMLElement, item: HTMLElement) => {
  const [goal, box] = [mouth.getBoundingClientRect(), item.getBoundingClientRect()];
  return { x: goal.left + goal.width / 2 - box.left - box.width / 2, y: goal.top + goal.height / 2 - box.top - box.height / 2 };
};
// Links are written letter by letter and the worm spits the rest out of the button, on closing it swallows everything again
export const createMenuItems = (panel: HTMLElement, mouth: HTMLElement) => {
  let running: Animation[] = [];
  const links = () => [...panel.querySelectorAll<HTMLElement>("nav[data-items] > *")];
  const others = () => [...panel.querySelectorAll<HTMLElement>("div[data-items] > :not([data-items])")];
  const stop = () => {
    running.forEach((animation) => animation.cancel());
    running = [];
  };
  const logo = (part: string) => [...panel.querySelectorAll(`[data-logo="${part}"]`)];
  const dash = (strokeDashoffset: number) => ({ strokeDasharray: "1 2", strokeDashoffset });
  const writeLogo = () => {
    logo("line").forEach((line) =>
      running.push(
        line.animate([{ opacity: 0 }, { opacity: 0 }], { duration: LOGO_AT_MS }),
        line.animate([dash(1), dash(0)], { duration: 760, delay: LOGO_AT_MS, easing: "cubic-bezier(.65,0,.35,1)", fill: "backwards" })
      )
    );
    logo("name").forEach((letter, index) =>
      running.push(
        letter.animate(
          [
            { opacity: 0, transform: `translateY(80%) rotate(${((index * 37) % 60) - 30}deg) scale(0.4)` },
            { opacity: 1, transform: "none" },
          ],
          { duration: 550, delay: LOGO_AT_MS + 160 + index * 40, easing: SPRING, fill: "backwards" }
        )
      )
    );
    logo("suffix").forEach((letter, index) =>
      running.push(
        letter.animate(
          [
            { opacity: 0, transform: "translateX(-26px)" },
            { opacity: 1, transform: "none" },
          ],
          { duration: 420, delay: LOGO_AT_MS + 560 + index * 35, easing: SPRING, fill: "backwards" }
        )
      )
    );
  };
  const wipeLogo = () => {
    logo("line").forEach((line) =>
      running.push(
        line.animate([dash(0), dash(-1)], { duration: 300, easing: "ease-in", fill: "forwards" }),
        line.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 40, delay: 280, fill: "forwards" })
      )
    );
    [...logo("suffix"), ...logo("name")].reverse().forEach((letter, index) =>
      running.push(
        letter.animate(
          [
            { opacity: 1, transform: "none" },
            { opacity: 0, transform: `translateY(-70%) rotate(${index % 2 ? 24 : -24}deg) scale(0.4)` },
          ],
          { duration: 200, delay: index * 11, easing: "ease-in", fill: "forwards" }
        )
      )
    );
  };
  const gulp = (delay: number) =>
    mouth.animate([{ scale: "1 1" }, { scale: "1.18 0.88" }, { scale: "0.93 1.09" }, { scale: "1 1" }], { duration: 240, delay, easing: "ease-out" });
  const enter = () => {
    stop();
    if (!motionAllowed()) return;
    writeLogo();
    links().forEach((link, word) => {
      const start = LETTERS_AT_MS + word * WORD_GAP_MS;
      link.querySelectorAll("[data-letter]").forEach((letter, index) =>
        running.push(
          letter.animate(
            [
              { opacity: 0, transform: `translateY(85%) rotate(${((index * 37 + word * 23) % 70) - 35}deg) scale(0.35)` },
              { opacity: 1, transform: "none" },
            ],
            { duration: 600, delay: start + index * LETTER_GAP_MS, easing: SPRING, fill: "backwards" }
          )
        )
      );
      link.querySelectorAll("[data-held]").forEach((brackets) =>
        running.push(
          brackets.animate([{ opacity: 0, scale: "1.35" }, { opacity: 1, scale: "1" }], { duration: 320, delay: start + 460, easing: SPRING, fill: "backwards" })
        )
      );
    });
    others().forEach((item, index) => {
      const { x, y } = wayTo(mouth, item);
      const delay = FLIGHT_AT_MS + index * FLIGHT_GAP_MS;
      running.push(
        gulp(delay),
        item.animate(
          [
            { opacity: 0, transform: `translate(${x}px,${y}px) rotate(30deg) scale(0.08)`, easing: "ease-out" },
            { opacity: 1, transform: `translate(${x * 0.55}px,${y * 0.62}px) rotate(14deg) scale(0.6)`, offset: 0.3, easing: "cubic-bezier(.2,.6,.3,1)" },
            { opacity: 1, transform: "translate(-7px,10px) rotate(-5deg) scale(1.05)", offset: 0.72, easing: "ease-in-out" },
            { opacity: 1, transform: "none" },
          ],
          { duration: FLIGHT_MS, delay, fill: "backwards" }
        )
      );
    });
  };
  const leave = () => {
    stop();
    if (!motionAllowed()) return;
    wipeLogo();
    [...links(), ...others().reverse()].forEach((item, index) => {
      const { x, y } = wayTo(mouth, item);
      const delay = index * SWALLOW_GAP_MS;
      running.push(
        item.animate(
          [
            { opacity: 1, transform: "none", easing: "cubic-bezier(.3,0,.6,1)" },
            { opacity: 1, transform: "translate(-8px,8px) rotate(-5deg)", offset: 0.24, easing: "cubic-bezier(.5,0,.9,.7)" },
            { opacity: 1, transform: `translate(${x * 0.82}px,${y * 0.86}px) rotate(12deg) scale(0.42)`, offset: 0.84, easing: "linear" },
            { opacity: 0, transform: `translate(${x}px,${y}px) rotate(30deg) scale(0.06)` },
          ],
          { duration: SWALLOW_MS, delay, fill: "both" }
        ),
        gulp(delay + SWALLOW_MS - 60)
      );
    });
  };
  return { enter, leave, stop };
};