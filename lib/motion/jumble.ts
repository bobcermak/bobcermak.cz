import { motionAllowed } from "./setup";

export const MARK_DRAWN = {
  keyframes: [{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0)" }] as Keyframe[],
  timing: { duration: 520, easing: "cubic-bezier(.5,0,.15,1)" },
};
const SPREAD_MS = 260;
const WAVE = { duration: 620, easing: "cubic-bezier(.3,.6,.3,1)" };
// Letters somersault one after another, every other one the opposite way, a running wave is never cut
export const jumbleLetters = (word: Element) => {
  const letters = [...word.querySelectorAll("[data-letter]")];
  if (!motionAllowed() || letters.some((letter) => letter.getAnimations().length)) return;
  letters.forEach((letter, index) => {
    const side = index % 2 ? -1 : 1;
    const lift = 0.1 + Math.random() * 0.14;
    letter.animate(
      [
        { translate: "0 0", rotate: "0deg", scale: "1" },
        { translate: `0 ${-side * lift}em`, rotate: `${side * 200}deg`, scale: "1.25", offset: 0.45 },
        { translate: "0 0.05em", rotate: `${side * 372}deg`, scale: "1.1 0.86", offset: 0.78 },
        { translate: "0 0", rotate: `${side * 360}deg`, scale: "1" },
      ],
      { ...WAVE, delay: (index / letters.length) * SPREAD_MS }
    );
  });
};