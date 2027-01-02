import { playOnView } from "./playOnView";

const ENTRANCES: Record<string, { keyframes: Keyframe[]; duration: number; stagger: number; easing: string }> = {
  slide: {
    keyframes: [{ transform: "translateX(calc(100% + 120px)) rotate(3deg)" }, { transform: "translateX(-14px) rotate(-.6deg)", offset: 0.72 }, { transform: "none" }],
    duration: 900,
    stagger: 130,
    easing: "cubic-bezier(.3,0,.2,1)",
  },
  rise: {
    keyframes: [{ transform: "translateY(28px)", opacity: 0 }, { transform: "none", opacity: 1 }],
    duration: 560,
    stagger: 80,
    easing: "cubic-bezier(.2,.7,.2,1)",
  },
  pop: {
    keyframes: [
      { transform: "translateY(36px) scale(.4) rotate(-14deg)", opacity: 0 },
      { transform: "translateY(-6px) scale(1.07) rotate(3deg)", opacity: 1, offset: 0.62 },
      { transform: "none", opacity: 1 },
    ],
    duration: 700,
    stagger: 0,
    easing: "ease-out",
  },
};
// Brings in the parts of each footer row once the row itself is on the screen
export const playFooter = (footer: HTMLElement) => {
  const stops = [...footer.querySelectorAll("[data-footer-row]")].flatMap((row) =>
    [...row.querySelectorAll<HTMLElement>("[data-enter]")].map((element, index) => {
      const { keyframes, duration, stagger, easing } = ENTRANCES[element.dataset.enter ?? "rise"];
      return playOnView(row, { element, threshold: 0.3, keyframes, timing: { duration, delay: index * stagger, easing } });
    })
  );
  return () => stops.forEach((stop) => stop());
};