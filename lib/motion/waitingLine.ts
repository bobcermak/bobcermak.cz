import { BC_PATH, BC_STROKE } from "@/types/brand";
import { STEM_BOTTOM, STEM_END, STEM_TOP } from "./markStroke";

export type Point = [number, number];
type Size = { width: number; height: number };
const SVG_NS = "http://www.w3.org/2000/svg";
const PATIENCE_MS = 400;
const SCRIBBLE_MS = 1100;
const MARK_MS = 600;
const HOP_MS = 380;
const PULL_MS = 520;
const LEAVE_MS = 220;
const ROUND_MS = SCRIBBLE_MS + MARK_MS + HOP_MS;
const MARK_BOX = 100;
const MARK_SHARE = 0.74;
const MARK_SAMPLES = 220;
const SCRIBBLE_SAMPLES = 260;
const ATTEMPTS = 24;
const TAIL_SHARE = 0.3;
const GAP = 99999;
const WAYPOINTS = [[0.28, 0.28], [0.72, 0.35], [0.3, 0.7], [0.72, 0.7], [0.78, 0.35]];
const HOP = ["none", "scale(1.1, 0.88)", "scale(0.93, 1.1) rotate(-3deg)", "scale(1.03, 0.98) rotate(1deg)", "none"];
const between = (from: number, to: number) => from + (to - from) * Math.random();
const lengthOf = (points: Point[]) =>
  points.slice(1).reduce((sum, [x, y], index) => sum + Math.hypot(x - points[index][0], y - points[index][1]), 0);
const curve = (a: number, b: number, c: number, d: number, t: number) =>
  0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
const wildLine = ({ width, height }: Size, from: Point, to: Point): Point[] => {
  const mirrored = Math.random() < 0.5;
  const flipped = Math.random() < 0.5;
  const stops: Point[] = WAYPOINTS.map(([x, y], index) => {
    const last = index === WAYPOINTS.length - 1;
    return [((mirrored && !last ? 1 - x : x) + between(-0.07, 0.07)) * width, ((flipped && !last ? 1 - y : y) + between(-0.07, 0.07)) * height];
  });
  const track = [from, from, ...stops, to, to];
  const parts = track.length - 3;
  const turns = Math.round(between(7, 9)) * (Math.random() < 0.5 ? -1 : 1);
  const radiusY = height * between(0.16, 0.2);
  const radiusX = Math.min(width * 0.2, radiusY * 1.5);
  return Array.from({ length: SCRIBBLE_SAMPLES + 1 }, (_, index) => {
    const share = index / SCRIBBLE_SAMPLES;
    const part = Math.min(parts - 1, Math.floor(share * parts));
    const [a, b, c, d] = track.slice(part, part + 4);
    const t = share * parts - part;
    const loop = Math.sin(Math.PI * share) ** 0.7;
    const angle = share * turns * 2 * Math.PI;
    return [curve(a[0], b[0], c[0], d[0], t) + Math.cos(angle) * loop * radiusX, curve(a[1], b[1], c[1], d[1], t) + Math.sin(angle) * loop * radiusY];
  });
};
// How many points turn so sharply that a thick line would melt into a blob there
const blobs = (points: Point[], thickness: number) =>
  points.slice(2).filter(([x, y], index) => {
    const [[ax, ay], [bx, by]] = [points[index], points[index + 1]];
    const turn = Math.abs(Math.atan2((bx - ax) * (y - by) - (by - ay) * (x - bx), (bx - ax) * (x - bx) + (by - ay) * (y - by)));
    return Math.hypot(x - bx, y - by) < turn * thickness;
  }).length;
// A wild line with loops over the whole screen, different each time, the smoothest one of several random attempts
export const scribble = (size: Size, from: Point, to: Point, thickness: number) =>
  Array.from({ length: ATTEMPTS }, () => wildLine(size, from, to))
    .map((points) => ({ points, count: blobs(points, thickness) }))
    .reduce((best, next) => (next.count < best.count ? next : best)).points;
const markPoints = ({ width, height }: Size): Point[] => {
  const path = document.createElementNS(SVG_NS, "path");
  path.setAttribute("d", BC_PATH);
  const scale = (Math.min(width, height) * MARK_SHARE) / MARK_BOX;
  const step = path.getTotalLength() / MARK_SAMPLES;
  return Array.from({ length: MARK_SAMPLES + 1 }, (_, index) => {
    const { x, y } = path.getPointAtLength(index * step);
    return [width / 2 + (x - MARK_BOX / 2) * scale, height / 2 + (y - MARK_BOX / 2) * scale];
  });
};
const dash = (tail: number, head: number): Keyframe => ({ strokeDasharray: `${Math.max(0, head - tail)} ${GAP}`, strokeDashoffset: -tail });
// A wild line over the covered screen that folds into the mark and runs on, for as long as the next page is loading
export const createWaitingLine = (stage: SVGSVGElement) => {
  const paths = [...stage.querySelectorAll("path")];
  let animations: Animation[] = [];
  let timer = 0;
  let round = 0;
  const stop = () => {
    window.clearTimeout(timer);
    animations.forEach((animation) => animation.cancel());
    animations = [];
    paths.forEach((path) => path.removeAttribute("d"));
  };
  const draw = (from?: Point) => {
    const size = { width: window.innerWidth, height: window.innerHeight };
    const mark = markPoints(size);
    const thickness = (Math.min(size.width, size.height) * MARK_SHARE * BC_STROKE) / MARK_BOX;
    const wild = scribble(size, from ?? [-size.width * 0.15, size.height * between(0.2, 0.8)], mark[0], thickness);
    const start = lengthOf(wild);
    const length = lengthOf(mark);
    const at = (share: number) => start + length * share;
    const total = ROUND_MS + PULL_MS;
    const moments: [number, number, number][] = [
      [0, 0, 0],
      [SCRIBBLE_MS, start * TAIL_SHARE, start],
      [SCRIBBLE_MS + MARK_MS * 0.55, start * 0.75, at(STEM_TOP)],
      [SCRIBBLE_MS + MARK_MS * 0.55, start * 0.75, at(STEM_END)],
      [SCRIBBLE_MS + MARK_MS, start, at(1)],
      [ROUND_MS, start, at(1)],
      [ROUND_MS + PULL_MS * 0.4, at(STEM_BOTTOM), at(1)],
      [ROUND_MS + PULL_MS * 0.4, at(STEM_TOP), at(1)],
      [total, at(1), at(1)],
    ];
    const path = paths[round % paths.length];
    round += 1;
    path.setAttribute("d", `M${[...wild, ...mark.slice(1)].map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L")}`);
    const strokeWidth = `${thickness}px`;
    animations = animations.filter((animation) => animation.playState === "running");
    animations.push(
      path.animate(
        [...moments.map(([time, tail, head]) => ({ ...dash(tail, head), strokeWidth, offset: time / total })), { strokeWidth: 0, offset: 1 }],
        { duration: total, fill: "both" },
      ),
      stage.animate(HOP.map((transform) => ({ transform })), { duration: HOP_MS, delay: SCRIBBLE_MS + MARK_MS, easing: "ease-in-out" }),
    );
    timer = window.setTimeout(() => draw(mark[mark.length - 1]), ROUND_MS);
  };
  return {
    stop,
    start: () => {
      stop();
      timer = window.setTimeout(draw, PATIENCE_MS);
    },
    leave: () => {
      window.clearTimeout(timer);
      const running = animations;
      animations = paths.filter((path) => path.hasAttribute("d")).map((path) => {
        const { strokeDasharray, strokeDashoffset, strokeWidth } = getComputedStyle(path);
        const tail = -parseFloat(strokeDashoffset);
        const head = tail + parseFloat(strokeDasharray);
        return path.animate([{ ...dash(tail, head), strokeWidth }, { ...dash(head, head), strokeWidth: 0 }], { duration: LEAVE_MS, easing: "ease-in", fill: "both" });
      });
      running.forEach((animation) => animation.cancel());
    },
  };
};