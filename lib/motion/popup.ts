import { motionAllowed } from "./setup";

export type Opening = "roll" | "ball" | "swing" | "ring";
export type Closing = "crumple" | "fold" | "roll" | "drop" | "paint" | "stroke" | "swing";
const LIME = "#c6ff1a";
const INK = "#0b0c0a";
const SHADE = "rgb(11 12 10 / 0.62)";
const RADIUS = 30;
const WAYS: Closing[] = ["crumple", "fold", "drop", "paint", "stroke"];
const FLAT = "polygon(0 0,18% 0,34% 0,52% 0,70% 0,86% 0,100% 0,100% 30%,100% 66%,100% 100%,80% 100%,60% 100%,42% 100%,22% 100%,0 100%,0 64%,0 32%)";
const CRUMPLED = "polygon(20% 26%,30% 8%,42% 16%,54% 4%,66% 14%,80% 12%,84% 28%,96% 40%,86% 58%,88% 78%,72% 80%,60% 94%,46% 84%,30% 92%,20% 74%,6% 60%,14% 42%)";
let next = Math.floor(Math.random() * WAYS.length);
const layer = (css: string, inner = "") => {
  const element = document.createElement("div");
  element.setAttribute("aria-hidden", "true");
  element.style.cssText = css;
  element.innerHTML = inner;
  return element;
};
const roller = (size: number) =>
  `<i style="position:absolute;right:4px;top:50%;width:${size}px;height:${size}px;margin-top:${-size / 2}px;border:4px solid ${INK};border-radius:50%;box-sizing:border-box;background:#fff"></i>`;
const rollStyle = (height: number) =>
  `height:${height}px;background:${LIME};border:4px solid ${INK};border-radius:${height / 2}px;box-sizing:border-box;pointer-events:none`;
// Lime line that draws itself around a window with three round corners and one sharp
export const traceWindow = (box: HTMLElement, radius = RADIUS, duration = 1100) => {
  const svg = box.querySelector<SVGSVGElement>(":scope > [data-trace]");
  const path = svg?.querySelector("path");
  if (!svg || !path) return () => {};
  const fit = () => {
    const { offsetWidth: w, offsetHeight: h } = box;
    const r = radius;
    path.setAttribute("d", `M0 ${h}V${r}A${r} ${r} 0 0 1 ${r} 0H${w - r}A${r} ${r} 0 0 1 ${w} ${r}V${h - r}A${r} ${r} 0 0 1 ${w - r} ${h}H0`);
  };
  fit();
  const sizes = new ResizeObserver(fit);
  sizes.observe(box);
  if (motionAllowed()) {
    path.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], {
      duration,
      delay: 250,
      easing: "cubic-bezier(.5,0,.2,1)",
      fill: "forwards",
    });
  } else path.style.strokeDashoffset = "0";
  return () => sizes.disconnect();
};
// Draws the same line once the box is on the screen
export const traceOnView = (box: HTMLElement, radius: number, duration: number) => {
  let stop = () => {};
  const observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      stop = traceWindow(box, radius, duration);
    },
    { threshold: 0.3 }
  );
  observer.observe(box);
  return () => {
    observer.disconnect();
    stop();
  };
};
const rise = (box: HTMLElement, delay: number) =>
  [...(box.querySelector(":scope > [data-content]") ?? box).children]
    .forEach((child, index) =>
      child.animate(
        [
          { opacity: 0, translate: "0 34px", rotate: `${index % 2 ? 4 : -4}deg` },
          { opacity: 1, translate: "0 0", rotate: "0deg" },
        ],
        { duration: 480, delay: delay + index * 80, easing: "cubic-bezier(.3,1.4,.5,1)", fill: "backwards" }
      )
    );
// A poster drops in rolled and unrolls
const unroll = (box: HTMLElement) => {
  const rect = box.getBoundingClientRect();
  const size = 46;
  const roll = layer(`position:absolute;left:-14px;right:-14px;top:0;z-index:9;${rollStyle(size)}`, roller(20));
  roll.dataset.enter = "";
  box.append(roll);
  box.animate(
    [
      { transform: `translateY(${-rect.top - 120}px) rotate(-14deg)`, easing: "cubic-bezier(.5,0,.8,.6)" },
      { transform: "none", offset: 0.55, easing: "cubic-bezier(.2,.6,.4,1)" },
      { transform: "translateY(-34px) rotate(4deg)", offset: 0.76, easing: "cubic-bezier(.6,0,.8,.4)" },
      { transform: "none" },
    ],
    { duration: 640 }
  );
  const open = { duration: 620, delay: 600, easing: "cubic-bezier(.5,0,.25,1)", fill: "both" } as const;
  box.animate(
    [{ clipPath: `inset(-60px -40px ${rect.height - size}px -40px)` }, { clipPath: "inset(-60px -40px 0px -40px)" }],
    { ...open, fill: "backwards" }
  );
  roll.animate([{ transform: "none" }, { transform: `translateY(${rect.height - size}px)` }], open);
  roll.animate([{ scale: "1 1" }, { scale: "1 0" }], { duration: 200, delay: 1200, fill: "forwards" }).onfinish = () => roll.remove();
  rise(box, 800);
  return 1150;
};
// A paper ball flies in and opens
const uncrumple = (box: HTMLElement) => {
  const rect = box.getBoundingClientRect();
  const { innerWidth: width, innerHeight: height } = window;
  const scale = `${Math.min(1, 170 / rect.width)},${Math.min(1, 170 / rect.height)}`;
  const at = (x: number, y: number, turn: number) => `translate(${x}px,${y}px) rotate(${turn}deg) scale(${scale})`;
  const floor = height - rect.bottom + rect.height / 2 - 80;
  const paper = layer(`position:absolute;inset:0;z-index:9;background:${LIME};border-radius:inherit;pointer-events:none`);
  paper.dataset.enter = "";
  box.append(paper);
  paper.animate([{ opacity: 1 }, { opacity: 1, offset: 0.7 }, { opacity: 0 }], { duration: 1150, fill: "both" }).onfinish = () => paper.remove();
  box.animate(
    [
      { transform: at(width * 0.6, -height * 0.4, -620), clipPath: CRUMPLED, easing: "cubic-bezier(.4,.1,.8,.6)" },
      { transform: at(width * 0.12, floor, -250), clipPath: CRUMPLED, offset: 0.36, easing: "cubic-bezier(.2,.6,.5,1)" },
      { transform: at(0, -40, -30), clipPath: CRUMPLED, offset: 0.62, easing: "ease-in-out" },
      { transform: at(0, 0, 8), clipPath: CRUMPLED, offset: 0.7, easing: "cubic-bezier(.3,1.3,.5,1)" },
      { transform: "none", clipPath: FLAT },
    ],
    { duration: 1150 }
  );
  rise(box, 860);
  return 1000;
};
// A tag on a string swings in, then the string leaves
const swingIn = (box: HTMLElement) => {
  const rect = box.getBoundingClientRect();
  const { innerHeight: height } = window;
  const string = layer(`position:absolute;left:50%;bottom:100%;width:8px;margin-left:-4px;height:${height}px;background:${LIME};transform-origin:50% 0;pointer-events:none`);
  string.dataset.enter = "";
  box.append(string);
  box.style.transformOrigin = `50% ${-rect.top}px`;
  box.animate(
    [
      { transform: `translateY(${-rect.bottom - 40}px) rotate(16deg)`, easing: "cubic-bezier(.3,.8,.4,1)" },
      { transform: "translateY(22px) rotate(-9deg)", offset: 0.32, easing: "ease-in-out" },
      { transform: "translateY(-6px) rotate(6deg)", offset: 0.52, easing: "ease-in-out" },
      { transform: "rotate(-3.4deg)", offset: 0.7, easing: "ease-in-out" },
      { transform: "rotate(1.4deg)", offset: 0.86, easing: "ease-in-out" },
      { transform: "none" },
    ],
    { duration: 1400 }
  );
  string.animate([{ transform: "none" }, { transform: `translateY(${-height}px)` }], {
    duration: 380,
    delay: 1330,
    easing: "cubic-bezier(.6,0,.8,.4)",
    fill: "forwards",
  }).onfinish = () => string.remove();
  return 700;
};
// A handset that rings its way onto the screen
const ringIn = (box: HTMLElement) => {
  box.style.transformOrigin = "50% 60%";
  box.animate(
    [
      { transform: "scale(.04) rotate(-50deg)" },
      { transform: "scale(1.05) rotate(5deg)", offset: 0.4 },
      { transform: "rotate(-4.5deg)", offset: 0.5 },
      { transform: "rotate(4deg)", offset: 0.59 },
      { transform: "rotate(-3deg)", offset: 0.68 },
      { transform: "rotate(2deg)", offset: 0.77 },
      { transform: "rotate(-1deg)", offset: 0.87 },
      { transform: "none" },
    ],
    { duration: 980, easing: "ease-in-out" }
  );
  rise(box, 500);
  return 800;
};
const OPENINGS: Record<Opening, (box: HTMLElement) => number> = { roll: unroll, ball: uncrumple, swing: swingIn, ring: ringIn };
export const openWindow = (box: HTMLElement, kind: Opening) => {
  if (!motionAllowed()) return traceWindow(box);
  const settled = OPENINGS[kind](box);
  let stop = () => {};
  const timer = window.setTimeout(() => {
    stop = traceWindow(box);
  }, settled);
  return () => {
    window.clearTimeout(timer);
    stop();
  };
};
// Sends a copy of the window away in one of several ways, so the real one can close at once
export const closeWindow = (box: HTMLElement, way?: Closing) => {
  box.getAnimations().forEach((animation) => animation.cancel());
  box.querySelectorAll("[data-enter]").forEach((element) => element.remove());
  const rect = box.getBoundingClientRect();
  if (!motionAllowed() || !rect.width) return;
  const { innerWidth: width, innerHeight: height } = window;
  const kind = way ?? WAYS[(next = (next + 1) % WAYS.length)];
  const ghosts: HTMLElement[] = [];
  const running: Animation[] = [];
  const add = (element: HTMLElement) => {
    document.body.append(element);
    ghosts.push(element);
    return element;
  };
  const copy = () => {
    const ghost = document.createElement("div");
    ghost.className = box.className;
    ghost.dataset.ghost = "";
    ghost.setAttribute("aria-hidden", "true");
    ghost.inert = true;
    ghost.innerHTML = box.innerHTML;
    ghost.querySelectorAll("[id]").forEach((element) => element.removeAttribute("id"));
    ghost.querySelector("[data-cookie]")?.remove();
    ghost.style.cssText = `position:fixed;display:block;inset:auto;left:${rect.left}px;top:${rect.top}px;width:${rect.width}px;height:${rect.height}px;max-width:none;max-height:none;margin:0;z-index:96;pointer-events:none;transition:none`;
    const drawn = box.querySelector("[data-trace] path");
    const line = ghost.querySelector<SVGPathElement>("[data-trace] path");
    if (drawn && line) line.style.strokeDashoffset = getComputedStyle(drawn).strokeDashoffset;
    return add(ghost);
  };
  if (box.matches("dialog")) {
    const shade = add(layer(`position:fixed;inset:0;z-index:95;background:${SHADE};pointer-events:none`));
    running.push(shade.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 420, delay: way ? 680 : 180, fill: "both" }));
  }
  const ghost = copy();
  if (kind === "crumple") {
    const sx = Math.min(1, 150 / rect.width);
    const sy = Math.min(1, 150 / rect.height);
    running.push(
      ghost.animate(
        [
          { transform: "none", clipPath: FLAT },
          { transform: `rotate(-9deg) scale(${0.55 + sx * 0.45},${0.5 + sy * 0.4})`, clipPath: CRUMPLED, offset: 0.24 },
          { transform: `rotate(14deg) scale(${sx},${sy})`, clipPath: CRUMPLED, offset: 0.42 },
          { transform: `translate(${(width - rect.left) * 0.3}px,${-Math.min(240, height * 0.28)}px) rotate(240deg) scale(${sx},${sy})`, clipPath: CRUMPLED, offset: 0.68 },
          { transform: `translate(${width - rect.left}px,${height - rect.top + 200}px) rotate(620deg) scale(${sx},${sy})`, clipPath: CRUMPLED },
        ],
        { duration: 1050, easing: "cubic-bezier(.4,.1,.7,.9)", fill: "both" }
      )
    );
  } else if (kind === "swing") {
    const string = layer(`position:absolute;left:50%;bottom:calc(100% - 4px);width:8px;margin-left:-4px;height:${height}px;background:${LIME}`);
    ghost.append(string);
    ghost.style.transformOrigin = `50% ${-rect.top}px`;
    string.animate([{ transform: `translateY(${-height}px)` }, { transform: "none" }], { duration: 240, easing: "cubic-bezier(.3,0,.6,1)", fill: "both" });
    running.push(
      ghost.animate(
        [
          { transform: "none", easing: "cubic-bezier(.2,.6,.4,1)" },
          { transform: "translateY(30px) rotate(3.2deg)", offset: 0.3, easing: "cubic-bezier(.45,0,.55,1)" },
          { transform: "translateY(16px) rotate(-3.2deg)", offset: 0.58, easing: "cubic-bezier(.6,0,.85,.5)" },
          { transform: `translateY(${-rect.bottom - 60}px) rotate(5deg)` },
        ],
        { duration: 900, delay: 200, fill: "both" }
      )
    );
  } else if (kind === "fold" || kind === "roll") {
    const size = Math.min(46, rect.height * 0.3);
    const roll = add(layer(`position:fixed;left:${rect.left - 12}px;top:${rect.top - size / 2}px;width:${rect.width + 24}px;z-index:97;${rollStyle(size)}`, roller(size * 0.42)));
    const leave: Keyframe[] =
      kind === "roll"
        ? [
            { transform: "translateY(26px) rotate(3deg)", offset: 0.64, easing: "cubic-bezier(.6,0,.85,.5)" },
            { transform: `translateY(${-rect.top - 140}px) rotate(-14deg)` },
          ]
        : [
            { transform: "translateY(-54px) rotate(-9deg)", offset: 0.62, easing: "cubic-bezier(.6,0,.9,.6)" },
            { transform: `translate(${width * 0.3}px,${height - rect.top + 260}px) rotate(150deg)` },
          ];
    running.push(
      ghost.animate([{ clipPath: "inset(-4px -10px 0 -10px)" }, { clipPath: "inset(-4px -10px 100% -10px)" }], {
        duration: 600,
        easing: "cubic-bezier(.5,0,.4,1)",
        fill: "both",
      }),
      roll.animate(
        [
          { transform: `translateY(${rect.height}px) scaleY(.3)`, easing: "cubic-bezier(.5,0,.4,1)" },
          { transform: "translateY(0) scaleY(1)", offset: 0.46, easing: "cubic-bezier(.2,.7,.4,1)" },
          ...leave,
        ],
        { duration: 1300, fill: "both" }
      )
    );
  } else if (kind === "drop") {
    ghost.style.transformOrigin = "26px 26px";
    running.push(
      ghost.animate(
        [
          { transform: "none", easing: "cubic-bezier(.4,0,.6,1)" },
          { transform: "rotate(38deg)", offset: 0.25, easing: "cubic-bezier(.4,0,.6,1)" },
          { transform: "rotate(14deg)", offset: 0.43, easing: "cubic-bezier(.4,0,.6,1)" },
          { transform: "rotate(27deg)", offset: 0.58, easing: "cubic-bezier(.6,0,.9,.6)" },
          { transform: `translateY(${height - rect.top + rect.width}px) rotate(74deg)` },
        ],
        { duration: 1250, fill: "both" }
      )
    );
  } else if (kind === "paint") {
    const { width: w, height: h } = rect;
    const thick = (h / 3) * 1.5;
    const path = [0, 1, 2]
      .map((row) => {
        const y = (h / 3) * (row + 0.5);
        const [a, b] = row % 2 ? [w + thick, -thick] : [-thick, w + thick];
        const tilt = row % 2 ? 6 : -6;
        return `${row ? "L" : "M"}${a} ${y + tilt}L${b} ${y - tilt}`;
      })
      .join("");
    ghost.style.overflow = "hidden";
    ghost.insertAdjacentHTML(
      "beforeend",
      `<svg data-brush viewBox="0 0 ${w} ${h}" style="position:absolute;inset:0;width:100%;height:100%;max-width:none;z-index:9" fill="none" stroke-linecap="round" stroke-linejoin="round"><path pathLength="1" d="${path}" stroke="${LIME}" stroke-width="${thick}" stroke-dasharray="1 2"/></svg>`
    );
    ghost.querySelector("[data-brush] path")?.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 560, easing: "cubic-bezier(.4,0,.4,1)", fill: "both" });
    running.push(
      ghost.animate(
        [
          { clipPath: "polygon(0 0,120% 0,100% 100%,0 100%)", transform: "none" },
          { clipPath: "polygon(130% 0,140% 0,120% 100%,110% 100%)", transform: "translateX(30px)" },
        ],
        { duration: 380, delay: 540, easing: "cubic-bezier(.6,0,.4,1)", fill: "both" }
      )
    );
  } else {
    const cy = rect.top + rect.height / 2;
    const q = rect.width * 0.9;
    const x0 = rect.left + rect.width * 0.05;
    const r = Math.min(120, height * 0.16);
    const y1 = Math.max(r * 2 + 30, Math.min(height - 40, cy));
    const ink = layer(`position:absolute;inset:0;z-index:9;background:${LIME}`);
    ghost.append(ink);
    ink.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, fill: "both" });
    running.push(
      ghost.animate(
        [
          { transform: "none", opacity: 1 },
          { transform: `scale(.96,${26 / rect.height})`, opacity: 1, offset: 0.9 },
          { transform: `scale(.9,${26 / rect.height})`, opacity: 0 },
        ],
        { duration: 360, easing: "cubic-bezier(.6,0,.3,1)", fill: "both" }
      )
    );
    const track = add(
      layer(
        "position:fixed;inset:0;z-index:97;pointer-events:none",
        `<svg width="${width}" height="${height}" fill="none" stroke-linecap="round" style="max-width:none"><path stroke="${LIME}" stroke-width="26" d="M${x0} ${cy}H${x0 + q}C${x0 + q + r * 1.4} ${cy} ${x0 + q + r} ${y1 - r * 2} ${x0 + q - r * 0.2} ${y1 - r * 2}S${x0 + q - r * 1.4} ${y1} ${x0 + q} ${y1}S${width * 0.9} ${y1 - r} ${width + q + 80} ${y1 - r * 0.4}"/></svg>`
      )
    );
    const path = track.querySelector("path");
    if (path) {
      const length = path.getTotalLength();
      path.style.strokeDasharray = `${q} ${length * 2}`;
      running.push(
        path.animate(
          [
            { strokeDashoffset: 0, opacity: 0 },
            { strokeDashoffset: 0, opacity: 1, offset: 0.02 },
            { strokeDashoffset: -length, opacity: 1 },
          ],
          { duration: 1000, delay: 310, easing: "cubic-bezier(.5,.1,.6,1)", fill: "both" }
        )
      );
    }
  }
  const clear = () => ghosts.forEach((element) => element.remove());
  Promise.all(running.map((animation) => animation.finished)).then(clear, clear);
  window.setTimeout(clear, 2600);
};