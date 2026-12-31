import { motionAllowed, ScrollTrigger } from "./setup";

export type FoldTiming = { open: number; close: number };
const OPEN = "cubic-bezier(.3,1.1,.4,1)";
const CLOSE = "cubic-bezier(.45,0,.2,1)";
const FOLD = "details[data-fold]";
const HANDLE = "summary, [data-fold=whole] > [data-fold-body]";
const FOLDED: Keyframe = { height: "0px", opacity: 0, marginTop: "0px", marginBottom: "0px", paddingTop: "0px", paddingBottom: "0px", overflow: "hidden" };
const settle = () => ScrollTrigger.refresh(true);
// Opens and closes native details with movement and keeps at most one of the group open
export const foldDetails = (root: HTMLElement, { open: openMs, close: closeMs }: FoldTiming) => {
  const running = new Map<Element, Animation>();
  const isOpen = (fold: HTMLDetailsElement) => fold.open && !fold.hasAttribute("data-closing");
  const animate = (fold: HTMLDetailsElement, open: boolean) => {
    const body = fold.querySelector<HTMLElement>("[data-fold-body]");
    if (!body) return;
    const now = { height: `${body.offsetHeight}px`, opacity: getComputedStyle(body).opacity };
    const halfway = running.has(body);
    running.get(body)?.cancel();
    running.delete(body);
    if (open) {
      fold.open = true;
      fold.removeAttribute("data-closing");
    } else if (motionAllowed()) fold.setAttribute("data-closing", "");
    else fold.open = false;
    if (!motionAllowed()) return settle();
    const start = open ? (halfway ? { ...now, overflow: "hidden" } : FOLDED) : { ...now, overflow: "hidden" };
    const end = open ? { height: `${body.offsetHeight}px`, opacity: 1, overflow: "hidden" } : FOLDED;
    const animation = body.animate([start, end], { duration: open ? openMs : closeMs, easing: open ? OPEN : CLOSE, fill: open ? "none" : "forwards" });
    running.set(body, animation);
    animation.onfinish = () => {
      running.delete(body);
      if (!open) {
        fold.open = false;
        fold.removeAttribute("data-closing");
      }
      animation.cancel();
      settle();
    };
  };
  const toggle = (event: MouseEvent) => {
    const target = event.target as Element;
    const handle = target.closest(HANDLE);
    const fold = handle?.closest<HTMLDetailsElement>(FOLD);
    if (!handle || !fold || !root.contains(fold)) return;
    if (!handle.matches("summary") && (target.closest("a, button") || !window.getSelection()?.isCollapsed)) return;
    event.preventDefault();
    const open = !isOpen(fold);
    if (open) [...root.querySelectorAll<HTMLDetailsElement>(FOLD)].filter((other) => other !== fold && isOpen(other)).forEach((other) => animate(other, false));
    animate(fold, open);
  };
  root.addEventListener("click", toggle);
  return () => {
    root.removeEventListener("click", toggle);
    running.forEach((animation) => animation.cancel());
  };
};