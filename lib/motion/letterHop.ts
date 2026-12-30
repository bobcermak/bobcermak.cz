import { motionAllowed } from "./setup";

const LETTER = "[data-letter]";
const LEAN = 14;
const hopping = new WeakSet<Element>();
// The letter under the mouse or finger jumps up, leans to a random side and lands
export const hopLetter = (target: EventTarget) => {
  const letter = (target as Element).closest(LETTER);
  if (!letter || hopping.has(letter) || !motionAllowed()) return;
  hopping.add(letter);
  letter.animate(
    [
      { translate: "0 0", rotate: "0deg" },
      { translate: "0 -0.22em", rotate: `${(Math.random() * 2 - 1) * LEAN}deg`, offset: 0.35 },
      { translate: "0 0.03em", rotate: "0deg", offset: 0.7 },
      { translate: "0 0", rotate: "0deg" },
    ],
    { duration: 560, easing: "cubic-bezier(.3,.6,.3,1)" }
  ).onfinish = () => hopping.delete(letter);
};