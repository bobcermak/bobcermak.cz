import { motionAllowed } from "./setup";

const SPRING = "cubic-bezier(.3,1.7,.5,1)";
const WORD = "[data-word-part]";
const MARK = "[data-bubble-mark]";
// The bubble jumps out, an exclamation mark falls into it and the words tumble in
export const showBubble = (bubble: HTMLElement) => {
  if (!motionAllowed()) return;
  const home = bubble.parentElement;
  if (home) {
    const height = home.offsetHeight;
    bubble.style.display = "none";
    const before = home.offsetHeight;
    bubble.style.display = "";
    if (height > before) home.animate([{ height: `${before}px` }, { height: `${height}px` }], { duration: 260, easing: "ease-out" });
  }
  bubble.animate(
    [
      { transform: "scale(.1,.3) rotate(-14deg)" },
      { transform: "scale(1.05,.94) rotate(2.4deg)", offset: 0.45 },
      { transform: "scale(.985,1.03) rotate(-1.2deg)", offset: 0.72 },
      { transform: "none" },
    ],
    { duration: 560, easing: "ease-out" }
  );
  bubble.querySelector(MARK)?.animate(
    [
      { transform: "translateY(-120px) rotate(-200deg)", opacity: 0, easing: "cubic-bezier(.5,0,.9,.6)" },
      { transform: "translateY(0) scale(1.35,.6)", opacity: 1, offset: 0.42, easing: "ease-out" },
      { transform: "translateY(-16px) rotate(14deg)", offset: 0.62, easing: "ease-in" },
      { transform: "translateY(0) scale(1.15,.85)", offset: 0.8 },
      { transform: "none", opacity: 1 },
    ],
    { duration: 820, delay: 60, fill: "backwards" }
  );
  bubble.querySelectorAll(WORD).forEach((word, index) =>
    word.animate(
      [
        { transform: `translateY(${index % 2 ? -34 : 30}px) rotate(${index % 2 ? 38 : -32}deg) scale(.4)`, opacity: 0 },
        { transform: "none", opacity: 1 },
      ],
      { duration: 460, delay: 150 + index * 42, easing: SPRING, fill: "backwards" }
    )
  );
};
const keepColors = (from: Element, to: HTMLElement) => {
  const { backgroundColor, color } = getComputedStyle(from);
  Object.assign(to.style, { backgroundColor, color });
};
const fallApart = (copy: HTMLElement, box: DOMRect) => {
  copy.setAttribute("aria-hidden", "true");
  copy.style.cssText += `;position:fixed;left:${box.left}px;top:${box.top}px;width:${box.width}px;height:${box.height}px;margin:0;overflow:hidden;z-index:45;pointer-events:none`;
  document.body.append(copy);
  copy.animate([{ opacity: 1 }, { opacity: 1, offset: 0.7 }, { opacity: 0 }], { duration: 680, fill: "forwards" }).onfinish = () => copy.remove();
  copy.querySelectorAll(`${WORD}, ${MARK}`).forEach((part, index) =>
    part.animate(
      [
        { transform: "none", opacity: 1, easing: "cubic-bezier(.3,0,.8,.5)" },
        {
          transform: `translate(${((index % 3) - 1) * 26}px,${box.height + 20 + (index % 4) * 14}px) rotate(${(index % 2 ? 1 : -1) * (50 + ((index * 17) % 70))}deg)`,
          opacity: 0,
        },
      ],
      { duration: 560, delay: index * 22, fill: "both" }
    )
  );
};
// A fixed error falls apart word by word inside a copy, so the real one can go at once
export const dropBubble = (bubble: HTMLElement) => {
  const box = bubble.getBoundingClientRect();
  const home = bubble.parentElement;
  if (!motionAllowed() || !box.width || !home) return;
  const height = home.offsetHeight;
  const copy = bubble.cloneNode(true) as HTMLElement;
  const mark = bubble.querySelector(MARK);
  keepColors(bubble, copy);
  if (mark) keepColors(mark, copy.querySelector<HTMLElement>(MARK)!);
  queueMicrotask(() => {
    if (bubble.isConnected || !home.isConnected) return;
    fallApart(copy, box);
    const now = home.offsetHeight;
    if (home.childElementCount || height <= now) return;
    home.animate([{ height: `${height}px` }, { height: `${now}px` }], { duration: 300, delay: 160, easing: "ease-in-out", fill: "backwards" });
  });
};
export const shakeField = (field: HTMLElement) => {
  if (!motionAllowed()) return;
  field.animate(
    [0, -8, 8, -8, 8, 0].map((x) => ({ transform: `translateX(${x}px)` })),
    { duration: 320, easing: "ease" }
  );
};