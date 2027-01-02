import { moveScroll } from "@/lib/lenis";
import { replaceScrollbar } from "@/lib/scrollbar";
import { gsap, motionAllowed } from "./setup";
import { backgroundOf, isDark, isLime, type Rgb } from "./surface";

type LineParts = {
  root: HTMLElement;
  paths: SVGPathElement[];
  fill: SVGLinearGradientElement;
  edge: SVGLinearGradientElement;
  tip: HTMLElement;
  label: HTMLElement;
};
const TOP = 46;
const BOTTOM = 22;
const TIP_LENGTH = 34;
const LABEL_TOP = 88;
const SAMPLE_STEP = 40;
const SAMPLE_INSET = 18;
const ABOVE = -12;
const SHORT_WAY = 200;
const STAY_MS = 1500;
const REPAINT_MS = 500;
const LIME = "#c6ff1a";
const INK = "#0b0c0a";
const NOT_SURFACE = "header, [data-scroll-line]";
const pageLength = () => Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
const lineLength = () => window.innerHeight - BOTTOM - TOP;
const clampShare = (share: number) => Math.min(1, Math.max(0, share));
const surfaceReader = () => {
  const known = new Map<Element, Rgb>();
  return (y: number) => {
    const under = document.elementsFromPoint(window.innerWidth - SAMPLE_INSET, y).find((element) => !element.closest(NOT_SURFACE));
    return backgroundOf(under ?? null, known);
  };
};
type Piece = { from: number; color: Rgb };
// Splits the line into pieces by what lies under them, the borders are found by halving
const findPieces = (end: number, colorAt: (y: number) => Rgb) => {
  const pieces: Piece[] = [{ from: 0, color: colorAt(1) }];
  for (let previous = 1; previous < end; ) {
    const next = Math.min(previous + SAMPLE_STEP, end);
    const color = colorAt(next);
    if (String(color) !== String(pieces.at(-1)?.color)) {
      let [low, high] = [previous, next];
      while (high - low > 1.5) {
        const middle = (low + high) / 2;
        if (String(colorAt(middle)) === String(color)) high = middle;
        else low = middle;
      }
      pieces.push({ from: high, color });
    }
    previous = next;
  }
  return pieces;
};
const stops = (pieces: Piece[], paint: (color: Rgb) => string) =>
  pieces
    .map(({ from, color }, index) => {
      const offset = from / window.innerHeight;
      const before = index ? `<stop offset="${offset}" stop-color="${paint(pieces[index - 1].color)}"/>` : "";
      return `${before}<stop offset="${offset}" stop-color="${paint(color)}"/>`;
    })
    .join("");
const sectionAt = (y: number) => {
  let name = "";
  document.querySelectorAll<HTMLElement>("main section").forEach((section) => {
    const heading = section.offsetParent && section.querySelector("h1, h2");
    if (heading && section.getBoundingClientRect().top + window.scrollY <= y) name = heading.getAttribute("aria-label") ?? heading.textContent ?? "";
  });
  return name.trim().replace(/\s+/g, " ");
};
// Draws the line that stands for the scrollbar, it sways with the speed and the page can be dragged by it
export const startScrollLine = ({ root, paths, fill, edge, tip, label }: LineParts) => {
  let shown = window.scrollY;
  let sway = 0;
  let phase = 0;
  let running = false;
  let dragged = false;
  let grip = 0;
  let hideTimer = 0;
  let skipped = false;
  let arrival: gsap.core.Tween | undefined;
  const touch = window.matchMedia("(hover: none)");
  const entry = { share: motionAllowed() && !touch.matches ? 0 : 1 };
  const painted = new Map<Element, string>();
  const put = (element: Element, content: string) => {
    if (painted.get(element) === content) return;
    painted.set(element, content);
    element.innerHTML = content;
  };
  const tint = (end: number) => {
    const colorAt = surfaceReader();
    const pieces = findPieces(Math.min(window.innerHeight - 1, end), colorAt);
    [fill, edge].forEach((gradient) => gradient.setAttribute("y2", String(window.innerHeight)));
    put(fill, stops(pieces, (color) => (isLime(color) ? INK : LIME)));
    put(edge, stops(pieces, (color) => (isDark(color) || isLime(color) ? `rgb(${color})` : INK)));
    const under = colorAt(Math.max(1, end - 16));
    tip.style.setProperty("--under", `rgb(${under})`);
    tip.toggleAttribute("data-lime", !isLime(under));
  };
  const paint = () => {
    const middle = root.clientWidth / 2;
    const width = motionAllowed() ? 3 + sway : 0;
    const x = (y: number) => middle + Math.sin(y / 27 + phase) * width;
    const goal = TOP + lineLength() * clampShare(shown / pageLength());
    const end = ABOVE + (goal - ABOVE) * entry.share;
    skipped = touch.matches && running && !skipped;
    if (!skipped) tint(end);
    let shape = `M${x(-8).toFixed(1)} -8`;
    for (let y = -1; y < end - TIP_LENGTH; y += 7) shape += `L${x(y).toFixed(1)} ${y}`;
    shape += `L${x(end - TIP_LENGTH).toFixed(1)} ${(end - TIP_LENGTH).toFixed(1)}`;
    paths.forEach((path) => path.setAttribute("d", shape));
    const lean = Math.atan((x(end) - x(end - 9)) / 9) * -57 * 0.8;
    tip.style.transform = `translate(${x(end) - middle}px, ${end}px) rotate(${lean.toFixed(1)}deg)`;
  };
  const step = (_time: number, delta: number) => {
    const share = (perFrame: number) => 1 - (1 - perFrame) ** (delta * 0.06);
    const gap = window.scrollY - shown;
    const moved = gap * (motionAllowed() ? share(0.35) : 1);
    const speed = Math.abs(gap);
    shown += moved;
    sway += (Math.min(7, speed * 0.09) - sway) * share(0.16);
    phase += Math.min(0.35, speed * 0.006) * Math.sign(gap || 1) * delta * 0.06;
    if (speed <= 0.4 && sway <= 0.06) {
      shown = window.scrollY;
      running = false;
      gsap.ticker.remove(step);
    }
    paint();
  };
  const follow = () => {
    root.setAttribute("data-moving", "");
    window.clearTimeout(hideTimer);
    hideTimer = window.setTimeout(() => dragged || root.removeAttribute("data-moving"), STAY_MS);
    if (running) return;
    running = true;
    gsap.ticker.add(step);
  };
  const fit = () => {
    root.hidden = pageLength() < window.innerHeight * 0.25;
    if (!running && !root.hidden) paint();
  };
  const placeAt = (y: number) => clampShare((y - TOP) / lineLength()) * pageLength();
  const showName = (y: number) => {
    const name = sectionAt(placeAt(y) + window.innerHeight * 0.35);
    label.textContent = name;
    label.style.transform = `translateY(${Math.min(window.innerHeight - 60, Math.max(LABEL_TOP, y - 22))}px)`;
    root.toggleAttribute("data-named", !!name);
  };
  const grab = (event: PointerEvent) => {
    if (event.button !== 0) return;
    event.preventDefault();
    arrival?.progress(1);
    root.setPointerCapture(event.pointerId);
    dragged = true;
    root.setAttribute("data-dragged", "");
    grip = event.clientY - (TOP + (lineLength() * window.scrollY) / pageLength());
    showName(event.clientY);
  };
  const drag = (event: PointerEvent) => {
    if (dragged && event.buttons) moveScroll(placeAt(event.clientY - grip));
    showName(event.clientY);
  };
  const drop = () => {
    dragged = false;
    root.removeAttribute("data-dragged");
    root.removeAttribute("data-named");
    follow();
  };
  const leave = () => dragged || root.removeAttribute("data-named");
  const isSeen = () => !document.hidden && !root.hidden && (!touch.matches || root.hasAttribute("data-moving"));
  const events = new AbortController();
  const { signal } = events;
  const size = new ResizeObserver(fit);
  const timer = window.setInterval(() => running || !isSeen() || paint(), REPAINT_MS);
  const returnScrollbar = replaceScrollbar();
  window.addEventListener("scroll", follow, { passive: true, signal });
  window.addEventListener("resize", fit, { signal });
  root.addEventListener("pointerdown", grab, { signal });
  root.addEventListener("pointermove", drag, { signal });
  root.addEventListener("pointerup", drop, { signal });
  root.addEventListener("pointercancel", drop, { signal });
  root.addEventListener("pointerleave", leave, { signal });
  size.observe(document.body);
  fit();
  const short = lineLength() * clampShare(shown / pageLength()) < SHORT_WAY;
  if (entry.share < 1) arrival = gsap.to(entry, { share: 1, duration: 1.1, delay: 0.6, ease: short ? "back.out(2.6)" : "power3.out", onUpdate: () => void (running || root.hidden || paint()) });
  return () => {
    events.abort();
    arrival?.kill();
    size.disconnect();
    window.clearInterval(timer);
    window.clearTimeout(hideTimer);
    gsap.ticker.remove(step);
    returnScrollbar();
  };
};