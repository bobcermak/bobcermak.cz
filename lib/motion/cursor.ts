import { gsap } from "./setup";
import { backgroundOf, isDark } from "./surface";

type CursorParts = {
  root: HTMLElement;
  corners: HTMLElement[];
  dot: HTMLElement;
  pencil: SVGSVGElement;
  cross: HTMLElement;
};
type Look = "free" | "lock" | "pen" | "cross" | "off";
const CONTROL = "a, button, label, summary, select";
const ALWAYS_HELD = "[data-cursor-hold], summary";
const OPEN_FOLD = "details[open] > summary, [data-fold=whole][open] > [data-fold-body]";
const TEXT_FIELD = "input:not([type=radio], [type=checkbox], [type=range], [type=color], [type=file], [type=submit]), textarea";
const CHANGING = "[data-sky]";
const WINDOW = "[data-closes], dialog, [role=dialog]";
const SIZE = 38;
const HOLD_GAP = 18;
const CORNER = 11;
const HELD_HEIGHT = 96;
const HELD_WIDTH = 460;
const CLICK_WAIT_MS = 30;
const place = (element: HTMLElement | SVGElement, x: number, y: number) => {
  element.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
};
// The header is fixed, so what lies behind it is told by its own mark and not by its parents
const liesOnDark = (target: Element, held: Element | null) => {
  const dialog = target.closest("dialog");
  if (dialog?.dataset.surface && held?.parentElement === dialog) return dialog.dataset.surface === "dark";
  const header = dialog ? null : target.closest<HTMLElement>("header[data-surface]");
  if (!header) return isDark(backgroundOf(held?.parentElement ?? target));
  const dark = header.dataset.surface === "dark";
  return target.closest("nav[data-solid]") ? !dark : dark;
};
const isBackdrop = (target: Element, x: number, y: number) => {
  if (!target.matches("dialog")) return false;
  const box = target.getBoundingClientRect();
  return x < box.left || x > box.right || y < box.top || y > box.bottom;
};
// Draws the cursor: brackets that hold a control, a pencil over text links and a cross over what a click closes
export const startCursor = ({ root, corners, dot, pencil, cross }: CursorParts) => {
  if (!root.showPopover) return;
  const page = document.documentElement;
  const mouse = { x: 0, y: 0 };
  const box = { x: 0, y: 0, width: SIZE, height: SIZE };
  let target: Element | null = null;
  let held: Element | null = null;
  let shown = false;
  let pressed = false;
  let stale = false;
  let clickTimer = 0;
  const raise = () => {
    if (root.matches(":popover-open")) root.hidePopover();
    root.showPopover();
  };
  const raiseOpen = () => {
    if (root.matches(":popover-open")) raise();
  };
  const look = (next: Element | null) => {
    target = next;
    stale = false;
    if (!next) return;
    const control = next.closest(CONTROL);
    const size = control?.getBoundingClientRect();
    const holds = !!control && !!size && (control.matches(ALWAYS_HELD) || (size.height < HELD_HEIGHT && size.width < HELD_WIDTH));
    held = holds ? control : null;
    let state: Look = held ? "lock" : "free";
    if (control?.querySelector("[data-brush]")) state = "pen";
    if (next.closest(TEXT_FIELD)) state = "off";
    if (next.closest(OPEN_FOLD) || next.closest(WINDOW)?.matches("[data-closes]") || isBackdrop(next, mouse.x, mouse.y)) state = "cross";
    root.dataset.cursor = state;
    root.toggleAttribute("data-point", state === "lock" && control!.matches("[data-cursor-point]"));
    root.toggleAttribute("data-dark", liesOnDark(next, held));
  };
  const step = (_time: number, delta: number) => {
    if (stale || (target && (!target.isConnected || target.matches("dialog")))) look(document.elementFromPoint(mouse.x, mouse.y));
    if (target?.closest(CHANGING)) root.toggleAttribute("data-dark", liesOnDark(target, held));
    const goal = { x: mouse.x, y: mouse.y, width: SIZE, height: SIZE };
    if (held) {
      const size = held.getBoundingClientRect();
      Object.assign(goal, {
        x: size.left + size.width / 2,
        y: size.top + size.height / 2,
        width: size.width + HOLD_GAP,
        height: size.height + HOLD_GAP,
      });
    }
    if (pressed) {
      goal.width -= 10;
      goal.height -= 10;
    }
    const share = 1 - 0.74 ** (delta * 0.06);
    (Object.keys(box) as (keyof typeof box)[]).forEach((key) => (box[key] += (goal[key] - box[key]) * share));
    const [left, right] = [box.x - box.width / 2, box.x + box.width / 2 - CORNER];
    const [top, bottom] = [box.y - box.height / 2, box.y + box.height / 2 - CORNER];
    place(corners[0], left, top);
    place(corners[1], right, top);
    place(corners[2], right, bottom);
    place(corners[3], left, bottom);
    place(dot, mouse.x - 4, mouse.y - 4);
    place(pencil, mouse.x - 2, mouse.y - 32);
    place(cross, mouse.x - 37, mouse.y - 37);
  };
  const hide = () => {
    if (!shown) return;
    shown = false;
    root.removeAttribute("data-shown");
    page.removeAttribute("data-mouse");
    gsap.ticker.remove(step);
  };
  const move = (event: PointerEvent) => {
    if (event.pointerType !== "mouse") return hide();
    Object.assign(mouse, { x: event.clientX, y: event.clientY });
    if (!shown) {
      shown = true;
      Object.assign(box, mouse);
      if (!root.matches(":popover-open")) raise();
      root.setAttribute("data-shown", "");
      page.setAttribute("data-mouse", "drawn");
      gsap.ticker.add(step);
    }
    if (event.target !== target || target?.matches("dialog")) look(event.target as Element);
  };
  const recheck = () => {
    stale = true;
  };
  const recheckSoon = () => {
    window.clearTimeout(clickTimer);
    clickTimer = window.setTimeout(recheck, CLICK_WAIT_MS);
  };
  const press = (event: PointerEvent) => {
    pressed = event.type === "pointerdown";
  };
  const overlaid = (event: Event) => {
    if (event.target === root || (event as ToggleEvent).newState !== "open" || !(event.target as Element).matches("[popover]")) return;
    raiseOpen();
    recheck();
  };
  const dialogs = new MutationObserver((changes) => {
    if (changes.some((change) => (change.target as Element).matches("dialog[open]"))) raiseOpen();
    recheck();
  });
  const events = new AbortController();
  const { signal } = events;
  window.addEventListener("pointermove", move, { passive: true, signal });
  window.addEventListener("scroll", recheck, { passive: true, signal });
  window.addEventListener("click", recheckSoon, { signal });
  ["pointerdown", "pointerup", "pointercancel"].forEach((name) => window.addEventListener(name, press as EventListener, { signal }));
  document.addEventListener("toggle", overlaid, { capture: true, signal });
  page.addEventListener("pointerleave", hide, { signal });
  dialogs.observe(document, { subtree: true, attributes: true, attributeFilter: ["open"] });
  return () => {
    events.abort();
    dialogs.disconnect();
    window.clearTimeout(clickTimer);
    hide();
    if (root.matches(":popover-open")) root.hidePopover();
  };
};