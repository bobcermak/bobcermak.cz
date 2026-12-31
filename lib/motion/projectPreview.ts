import { gsap, motionAllowed } from "./setup";
import { createPainting, lookOf, MOUSE_PACE, TOUCH_PACE } from "./scribble";

const TRIGGER = "[data-preview]";
const HOVER = "(hover: hover)";
const NARROW = "(max-width: 900px)";
const EDGE_GAP = 24;
const TEXT_GAP = 50;
const SCREEN_GAP = 170;
const REST_LEAN = -3;
const NEXT_WAIT_MS = 160;
type Painting = ReturnType<typeof createPainting>;
// Picture of the project under the mouse or the focus, on a phone under the row in the middle of the screen
export const startPreviews = (stage: HTMLElement, layer: HTMLElement, svg: SVGSVGElement) => {
  const small = () => window.matchMedia(NARROW).matches;
  let owner: HTMLElement | null = null;
  let painting: Painting | null = null;
  let byMouse = false;
  let edge = 0;
  let lastX = 0;
  let calm = 0;
  let next = 0;
  const mouse = { x: -1, y: -1 };
  const place = (x: number, y: number, now: boolean) => {
    const half = layer.offsetWidth / 2;
    const goal = {
      x: Math.min(window.innerWidth - half - EDGE_GAP, Math.max(edge + half + TEXT_GAP, x + half * 0.5)),
      y: Math.min(window.innerHeight - SCREEN_GAP, Math.max(SCREEN_GAP, y)),
    };
    if (now || !motionAllowed()) return void gsap.set(layer, { ...goal, overwrite: true });
    gsap.to(layer, { ...goal, duration: 0.5, ease: "power3", overwrite: "auto" });
  };
  const lean = (rotation: number) => motionAllowed() && gsap.to(layer, { rotation, duration: 0.6, ease: "power3", overwrite: "auto" });
  const show = (trigger: HTMLElement) => {
    if (owner === trigger && painting) return;
    const old = painting;
    owner = trigger;
    window.clearTimeout(next);
    const start = () => {
      const fresh = createPainting(svg, lookOf(trigger), small() ? TOUCH_PACE : MOUSE_PACE);
      painting = fresh;
      layer.dataset.shown = trigger.dataset.preview;
      fresh.paint().then(() => old?.remove(), () => {});
    };
    if (!small() || !old) return start();
    void old.wipe();
    painting = null;
    next = window.setTimeout(start, NEXT_WAIT_MS);
  };
  const hide = () => {
    window.clearTimeout(next);
    owner = null;
    byMouse = false;
    layer.removeAttribute("data-shown");
    const old = painting;
    painting = null;
    void old?.wipe();
    [...svg.children].slice(0, -1).forEach((group) => group.remove());
  };
  const edgeOf = (trigger: HTMLElement) => {
    const name = trigger.querySelector("[data-preview-name]") ?? trigger;
    return Math.min(name.getBoundingClientRect().right, window.innerWidth * 0.52);
  };
  const triggerAt = (target: EventTarget | null) => (target as Element | null)?.closest?.<HTMLElement>(TRIGGER) ?? null;
  const isMouse = (event: PointerEvent) => event.pointerType === "mouse" && !small() && window.matchMedia(HOVER).matches;
  const over = (event: PointerEvent) => {
    if (!isMouse(event)) return;
    const trigger = triggerAt(event.target);
    if (!trigger) return byMouse ? hide() : undefined;
    const fresh = !painting;
    edge = edgeOf(trigger);
    byMouse = true;
    lastX = event.clientX;
    place(event.clientX, event.clientY, fresh);
    show(trigger);
  };
  const move = (event: PointerEvent) => {
    Object.assign(mouse, { x: event.clientX, y: event.clientY });
    if (!byMouse || !isMouse(event)) return;
    place(event.clientX, event.clientY, false);
    lean(Math.max(-9, Math.min(9, (event.clientX - lastX) * 0.6)));
    lastX = event.clientX;
    window.clearTimeout(calm);
    calm = window.setTimeout(() => lean(REST_LEAN), 90);
  };
  const leave = () => byMouse && hide();
  const scrolled = () => {
    if (!owner || small()) return;
    if (byMouse) return owner.contains(document.elementFromPoint(mouse.x, mouse.y)) ? undefined : hide();
    const box = owner.getBoundingClientRect();
    if (box.bottom < 0 || box.top > window.innerHeight) return hide();
    place(edge, box.top + box.height / 2, true);
  };
  const focus = (event: FocusEvent) => {
    const trigger = triggerAt(event.target);
    if (!trigger || small() || !trigger.matches(":focus-visible")) return;
    const box = trigger.getBoundingClientRect();
    byMouse = false;
    edge = edgeOf(trigger);
    place(edge, box.top + box.height / 2, true);
    show(trigger);
  };
  const blur = () => {
    if (!byMouse && !small()) hide();
  };
  const events = new AbortController();
  const { signal } = events;
  gsap.set(layer, { xPercent: -50, yPercent: -50 });
  stage.addEventListener("pointerover", over, { signal });
  window.addEventListener("pointermove", move, { passive: true, signal });
  stage.addEventListener("pointerleave", leave, { signal });
  document.documentElement.addEventListener("pointerleave", leave, { signal });
  window.addEventListener("scroll", scrolled, { passive: true, signal });
  stage.addEventListener("focusin", focus, { signal });
  stage.addEventListener("focusout", blur, { signal });
  return {
    showRow: (row: HTMLElement | null) => {
      if (row?.matches(TRIGGER) && row.hasAttribute("data-preview-middle")) show(row);
      else if (owner && small()) hide();
    },
    stop: () => {
      events.abort();
      window.clearTimeout(calm);
      window.clearTimeout(next);
      gsap.killTweensOf(layer);
      svg.replaceChildren();
    },
  };
};