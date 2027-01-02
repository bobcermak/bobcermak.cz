import { gsap } from "./setup";

type LensParts = {
  hero: HTMLElement;
  glass: HTMLElement;
  holder: HTMLElement;
  copy: HTMLElement;
  rim: SVGSVGElement;
};
type Point = { x: number; y: number };
const ZOOM = 1.22;
const RIM = { middle: 150, size: 330, radius: 104 };
const REACH = { back: 1.12, front: 1.6 };
const SWAY = { x: 26, y: 34 };
const RADIUS = { wide: 118, narrow: 58, least: 34 };
const DISCOUNT_AT = { x: 0.3, y: 0.46 };
const NARROW_TOP = 80;
const WIDE_TOP = 92;
const CATCH = 70;
const FINGER_LIFT = 46;
const GROW = { duration: 0.7, delay: 0.3, ease: "back.out(1.6)" };
const CONTROL = "a, button";
const SERVICES = "[data-services]";
const BESIDE = `${SERVICES} a, [data-actions] a, [data-actions] button`;
const FOLLOWED = "data-lens";
const clamp = (value: number, least: number, most: number) => Math.max(least, Math.min(most, value));
const isWide = () => window.innerWidth > 900;
// Place where the glass rests: over the drawing, clear of every text, its size gives way in low windows
const findRest = (hero: HTMLElement, stands: boolean) => {
  const part = (name: string) => hero.querySelector<HTMLElement>(`[data-${name}]`);
  const wide = isWide();
  const width = hero.clientWidth;
  const drawing = part("drawing");
  const title = part("title");
  const foot = part("foot");
  const sticker = part("sticker");
  const services = part("services");
  if (!drawing || !title || !foot || !services) return null;
  const underSticker = sticker ? sticker.offsetTop + sticker.offsetHeight + sticker.offsetWidth * 0.061 : 0;
  const top = Math.max(underSticker, wide ? WIDE_TOP : drawing.offsetTop);
  const bottom = wide ? foot.offsetTop : services.offsetTop + 20;
  const left = wide ? title.offsetLeft + title.offsetWidth : 0;
  const share = stands ? 0 : wide ? 1 : 0.5;
  const sway = { x: SWAY.x * share, y: Math.min(SWAY.y * share, (bottom - top) * 0.06) };
  const room = (bottom - top - 2 * sway.y) / (REACH.back + REACH.front);
  const radius = Math.max(RADIUS.least, Math.min(room, wide ? Math.min(RADIUS.wide, window.innerWidth * 0.082) : RADIUS.narrow));
  const right = width - radius * (wide ? REACH.front : 1.05) - sway.x;
  const discount = stands && hero.querySelector("[data-discount]");
  const at = discount
    ? { x: drawing.offsetWidth * DISCOUNT_AT.x, y: drawing.offsetHeight * DISCOUNT_AT.y }
    : { x: drawing.offsetWidth * 0.68, y: Math.min(drawing.offsetHeight * 0.68, drawing.offsetHeight - 130) };
  return {
    radius,
    sway,
    titleWidth: wide ? title.offsetWidth : 0,
    home: {
      x: clamp(drawing.offsetLeft + at.x, Math.min(right, left + radius * REACH.back + sway.x), right),
      y: clamp(drawing.offsetTop + at.y, top + radius * REACH.back + sway.y, bottom - radius * REACH.front - sway.y),
    },
  };
};
// Magnifying glass over the hero: follows the mouse or finger, steps aside for services and sways when left alone
export const startLens = ({ hero, glass, holder, copy, rim }: LensParts, moves: boolean) => {
  let rest = findRest(hero, !moves);
  let radius = rest?.radius ?? 0;
  let box = hero.getBoundingClientRect();
  let over = false;
  let beside: Element | null = null;
  let hold: Point | null = null;
  let backTimer = 0;
  let open = 1;
  let covered = !!document.querySelector("dialog[open]");
  let clock = 0;
  let running = false;
  const lens = { ...(rest?.home ?? { x: 0, y: 0 }) };
  const pointer = { x: 0, y: 0, known: false };
  const grown = { share: moves ? 0 : 1 };
  const place = () => {
    const share = grown.share * open;
    const scale = Math.abs(share - 1) < 0.002 ? "" : ` scale(${share})`;
    const corner = (RIM.middle * radius) / RIM.radius;
    glass.style.transform = `translate3d(${lens.x - radius}px, ${lens.y - radius}px, 0)${scale}`;
    holder.style.transform = `translate3d(${radius - ZOOM * lens.x}px, ${radius - ZOOM * lens.y}px, 0)`;
    rim.style.transform = `translate3d(${lens.x - corner}px, ${lens.y - corner}px, 0)${scale}`;
    glass.style.visibility = rim.style.visibility = share * radius < 1 ? "hidden" : "visible";
  };
  const measure = () => {
    rest = findRest(hero, !moves);
    if (!rest) return;
    radius = rest.radius;
    const corner = (RIM.middle * radius) / RIM.radius;
    glass.style.width = glass.style.height = `${2 * radius}px`;
    rim.style.width = rim.style.height = `${(RIM.size * radius) / RIM.radius}px`;
    rim.style.transformOrigin = `${corner}px ${corner}px`;
    copy.style.width = `${hero.clientWidth}px`;
    copy.style.height = `${hero.clientHeight}px`;
    if (rest.titleWidth) copy.style.setProperty("--title", `${rest.titleWidth}px`);
    else copy.style.removeProperty("--title");
    box = hero.getBoundingClientRect();
    if (!running) Object.assign(lens, rest.home);
    place();
  };
  const keep = ({ x, y }: Point): Point => {
    const edge = radius * (isWide() ? 1.25 : 1.05);
    return {
      x: clamp(x, edge, hero.clientWidth - edge),
      y: clamp(y, (isWide() ? WIDE_TOP : NARROW_TOP) + radius, hero.clientHeight - edge),
    };
  };
  const placeBeside = (element: Element): Point => {
    const item = element.getBoundingClientRect();
    const right = item.right - box.left;
    const fits = right + radius * 3 <= hero.clientWidth;
    return {
      x: fits ? right + radius * 1.35 : item.left - box.left - radius * 2,
      y: item.top - box.top + item.height / 2 - radius * 0.15,
    };
  };
  const goal = (): Point => {
    if (beside && !covered) return keep((hold = placeBeside(beside)));
    if (over && !covered) return keep((hold = { x: pointer.x - box.left, y: pointer.y - box.top }));
    if (hold) return keep(hold);
    const { home, sway } = rest ?? { home: lens, sway: { x: 0, y: 0 } };
    return { x: home.x + Math.sin(clock * 0.7) * sway.x, y: home.y + Math.sin(clock * 0.45) * sway.y };
  };
  const step = (_time: number, delta: number) => {
    const share = (left: number) => 1 - left ** (delta * 0.06);
    if (!hold && !over) clock += delta / 1000;
    const next = goal();
    if (over || beside) {
      window.clearTimeout(backTimer);
      backTimer = 0;
    } else if (hold && !backTimer) {
      backTimer = window.setTimeout(() => {
        hold = null;
        backTimer = 0;
      }, isWide() ? 1400 : 2200);
    }
    const speed = share(over ? 0.6 : beside ? 0.8 : 0.93);
    lens.x += (next.x - lens.x) * speed;
    lens.y += (next.y - lens.y) * speed;
    open += ((covered ? 0 : 1) - open) * share(0.8);
    if (Math.abs(open - (covered ? 0 : 1)) < 0.005) open = covered ? 0 : 1;
    place();
  };
  const run = (on: boolean) => {
    if (on === running) return;
    running = on;
    if (on) gsap.ticker.add(step);
    else gsap.ticker.remove(step);
  };
  const leave = () => {
    over = false;
    beside = null;
    document.documentElement.removeAttribute(FOLLOWED);
  };
  const look = (target: Element | null) => {
    if (!target || !hero.contains(target)) return leave();
    const spot = { x: pointer.x - box.left, y: pointer.y - box.top };
    const kept = keep(spot);
    beside = target.closest(BESIDE) ?? (target.closest(SERVICES) ? beside : null);
    over = !beside && !target.closest(CONTROL) && Math.hypot(kept.x - spot.x, kept.y - spot.y) < CATCH;
    document.documentElement.toggleAttribute(FOLLOWED, over);
  };
  const move = (event: PointerEvent) => {
    if (event.pointerType === "touch") return;
    Object.assign(pointer, { x: event.clientX, y: event.clientY, known: true });
    look(event.target as Element);
  };
  const scroll = () => {
    const seen = window.scrollY < hero.offsetHeight;
    run(seen);
    if (!seen) return leave();
    box = hero.getBoundingClientRect();
    if (pointer.known) look(document.elementFromPoint(pointer.x, pointer.y));
  };
  const touch = (event: PointerEvent) => {
    if (event.pointerType !== "touch") return;
    if (event.type === "pointerdown") over = !(event.target as Element).closest(CONTROL);
    if (!over) return;
    Object.assign(pointer, { x: event.clientX, y: event.clientY - (isWide() ? 0 : FINGER_LIFT), known: false });
    hold = { x: pointer.x - box.left, y: pointer.y - box.top };
  };
  const lift = (event: PointerEvent) => {
    if (event.pointerType === "touch") over = false;
  };
  const forget = () => {
    pointer.known = false;
    leave();
  };
  const events = new AbortController();
  const { signal } = events;
  const size = new ResizeObserver(measure);
  const dialogs = new MutationObserver(() => {
    covered = !!document.querySelector("dialog[open]");
  });
  [hero, ...hero.querySelectorAll("[data-title], [data-drawing]")].forEach((element) => size.observe(element));
  window.addEventListener("resize", measure, { signal });
  measure();
  if (moves) {
    gsap.to(grown, { share: 1, ...GROW });
    window.addEventListener("pointermove", move, { passive: true, signal });
    window.addEventListener("scroll", scroll, { passive: true, signal });
    document.documentElement.addEventListener("pointerleave", forget, { signal });
    hero.addEventListener("pointerdown", touch, { passive: true, signal });
    hero.addEventListener("pointermove", touch, { passive: true, signal });
    ["pointerup", "pointercancel", "pointerleave"].forEach((name) => hero.addEventListener(name, lift as EventListener, { signal }));
    dialogs.observe(document, { subtree: true, childList: true, attributes: true, attributeFilter: ["open"] });
    scroll();
  }
  return () => {
    events.abort();
    size.disconnect();
    dialogs.disconnect();
    window.clearTimeout(backTimer);
    gsap.killTweensOf(grown);
    run(false);
    leave();
  };
};