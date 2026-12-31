import { motionAllowed } from "./setup";

export type PictureFit = "whole" | "fill" | "poster";
export type PaintedLook = { src: string; paper: string; fit: PictureFit };
type Pace = { lime: number; photo: number; wait: number; ease: string; leaveLime: number; leavePhoto: number; leaveWait: number; leaveEase: string };
const NAMESPACE = "http://www.w3.org/2000/svg";
const SCRIBBLE = [
  "M30 58C160 24 330 20 446 46C330 76 130 104 34 132C160 106 330 102 448 126C330 160 130 184 32 212",
  "C160 188 330 184 446 206C330 240 130 262 40 292C170 274 320 270 438 288",
].join("");
export const PAINTING_BOX = "0 0 480 350";
const PLACES: Record<PictureFit, { x: number; y: number; width: number; height: number; preserveAspectRatio: string }> = {
  whole: { x: 26, y: 22, width: 428, height: 306, preserveAspectRatio: "xMidYMid meet" },
  fill: { x: -10, y: -10, width: 500, height: 370, preserveAspectRatio: "xMidYMid slice" },
  poster: { x: 0, y: -20, width: 480, height: 400, preserveAspectRatio: "xMidYMid slice" },
};
export const MOUSE_PACE: Pace = {
  lime: 600, photo: 750, wait: 140, ease: "cubic-bezier(.455,.03,.515,.955)",
  leaveLime: 450, leavePhoto: 400, leaveWait: 80, leaveEase: "cubic-bezier(.55,.085,.68,.53)",
};
export const TOUCH_PACE: Pace = {
  lime: 700, photo: 880, wait: 150, ease: "cubic-bezier(.4,0,.3,1)",
  leaveLime: 420, leavePhoto: 360, leaveWait: 70, leaveEase: "cubic-bezier(.4,0,.3,1)",
};
let lastId = 0;
const create = (name: string, attributes: Record<string, string | number>, children: Element[] = []) => {
  const element = document.createElementNS(NAMESPACE, name);
  Object.entries(attributes).forEach(([key, value]) => element.setAttribute(key, String(value)));
  element.append(...children);
  return element;
};
const stroke = (color: string, width: number) =>
  create("path", {
    d: SCRIBBLE, pathLength: 1, fill: "none", stroke: color, "stroke-width": width,
    "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-dasharray": "1 2", "stroke-dashoffset": 1,
  });
const draw = (path: Element, from: number, to: number, duration: number, delay: number, easing: string) =>
  path.animate([{ strokeDashoffset: from }, { strokeDashoffset: to }], motionAllowed() ? { duration, delay, easing, fill: "both" } : { duration: 0, fill: "both" });
// A lime brush scribbles first, a second stroke colours in the picture of the project
export const createPainting = (svg: SVGSVGElement, { src, paper, fit }: PaintedLook, pace: Pace) => {
  const id = `painting-${(lastId += 1)}`;
  const reveal = stroke("#fff", 86);
  const lime = stroke("#c6ff1a", 112);
  const mask = create("mask", { id, maskUnits: "userSpaceOnUse", x: -20, y: -20, width: 520, height: 400 }, [reveal]);
  const picture = create("g", { mask: `url(#${id})` }, [create("path", { fill: paper, d: "M-20 -20H500V370H-20Z" }), create("image", { href: src, ...PLACES[fit] })]);
  const group = create("g", {}, [mask, lime, picture]);
  svg.append(group);
  return {
    remove: () => group.remove(),
    paint: () => {
      draw(lime, 1, 0, pace.lime, 0, pace.ease);
      return draw(reveal, 1, 0, pace.photo, pace.wait, pace.ease).finished;
    },
    wipe: () => {
      draw(reveal, 0, -1, pace.leavePhoto, 0, pace.leaveEase);
      const gone = () => group.remove();
      return draw(lime, 0, -1, pace.leaveLime, pace.leaveWait, pace.leaveEase).finished.then(gone, gone);
    },
  };
};
export const lookOf = (trigger: HTMLElement, src = trigger.dataset.preview ?? ""): PaintedLook => ({
  src,
  paper: trigger.dataset.paper ?? "#fff",
  fit: (trigger.dataset.fit as PictureFit | undefined) ?? "whole",
});