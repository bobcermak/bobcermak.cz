import { placeScroll } from "@/lib/lenis";
import { ScrollTrigger } from "./setup";

const WAIT_MS = 200;
const LOADING_MS = 3000;
const INPUTS = ["wheel", "touchstart", "pointerdown", "keydown"];
const anchored = () => {
  try {
    return document.getElementById(decodeURIComponent(window.location.hash.slice(1)));
  } catch {
    return null;
  }
};
// Measures the scroll scenes again when the page changes its height, and keeps the opened anchor in place until the visitor moves
export const holdAnchor = (stage: HTMLElement) => {
  const target = anchored();
  const events = new AbortController();
  let holding = !!target && performance.now() < LOADING_MS * 2;
  let timer = 0;
  let known = stage.offsetHeight;
  const release = () => {
    holding = false;
    events.abort();
  };
  const settle = () => {
    ScrollTrigger.refresh(true);
    if (holding && target) placeScroll(target);
  };
  const size = new ResizeObserver(() => {
    if (Math.abs(stage.offsetHeight - known) < 2) return;
    known = stage.offsetHeight;
    window.clearTimeout(timer);
    timer = window.setTimeout(settle, WAIT_MS);
  });
  size.observe(stage);
  if (holding) {
    INPUTS.forEach((name) => window.addEventListener(name, release, { passive: true, signal: events.signal }));
    timer = window.setTimeout(settle, WAIT_MS);
  }
  const end = window.setTimeout(release, LOADING_MS);
  return () => {
    release();
    size.disconnect();
    window.clearTimeout(timer);
    window.clearTimeout(end);
  };
};