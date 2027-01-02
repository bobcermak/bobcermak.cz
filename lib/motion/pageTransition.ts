import { placeScroll } from "@/lib/lenis";
import { onPageDrawn } from "@/lib/pageDrawn";
import { keepPlace } from "@/lib/scrollPlace";
import { leavingUrl } from "./pageLinks";
import { motionAllowed } from "./setup";
import type { Sweep } from "./sweep";

type Router = {
  prefetch: (href: string) => void;
  push: (href: string) => void;
  stay: () => void;
};
type Phase = "idle" | "covering" | "waiting" | "revealing";
const GIVE_UP_MS = 4000;
const LOAD_MS = 8000;
const nextFrames = () => new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
const startPage = (url: URL) => {
  const target = url.hash ? document.getElementById(url.hash.slice(1)) : null;
  placeScroll(target ?? 0);
};
// Covers the old page with strokes, changes the address under them and uncovers the page that has really been drawn
export const startPageTransition = (sweep: Sweep, router: Router) => {
  let phase: Phase = "idle";
  let expected: URL | null = null;
  let run = 0;
  let timer = 0;
  const finish = async (leaving: Promise<unknown>) => {
    const current = run;
    phase = "revealing";
    await leaving;
    if (current !== run) return;
    sweep.clear();
    phase = "idle";
  };
  const reset = () => {
    run += 1;
    window.clearTimeout(timer);
    expected = null;
  };
  const open = (url: URL) => {
    expected = url;
    keepPlace(url.pathname);
    router.push(url.href);
  };
  const giveUp = (url: URL) => {
    reset();
    router.stay();
    window.location.assign(url.href);
    timer = window.setTimeout(() => void finish(sweep.reveal()), LOAD_MS);
  };
  const go = async (url: URL, covered: Promise<unknown>) => {
    const current = ++run;
    phase = "covering";
    router.prefetch(url.href);
    await covered;
    if (current !== run) return;
    phase = "waiting";
    timer = window.setTimeout(() => giveUp(url), GIVE_UP_MS);
    sweep.wait();
    open(url);
  };
  const follow = (event: MouseEvent) => {
    const url = leavingUrl(event);
    const covered = phase === "covering" || phase === "waiting";
    if (covered && url !== undefined) {
      event.preventDefault();
      event.stopImmediatePropagation();
      return;
    }
    if (!url) return;
    if (!motionAllowed()) {
      event.preventDefault();
      return open(url);
    }
    try {
      const covering = phase === "revealing" ? sweep.turnBack() : sweep.cover();
      event.preventDefault();
      void go(url, covering);
    } catch {
      sweep.clear();
    }
  };
  const arrive = async () => {
    const url = expected;
    if (!url) return;
    window.clearTimeout(timer);
    expected = null;
    startPage(url);
    document.querySelector("main")?.focus({ preventScroll: true });
    const current = run;
    await nextFrames();
    if (current !== run) return;
    startPage(url);
    if (phase === "waiting") void finish(sweep.reveal());
  };
  const goBack = () => {
    keepPlace(window.location.pathname);
    const before = phase;
    if (before === "idle" || before === "revealing") {
      expected = null;
      return;
    }
    reset();
    if (before === "covering") return void finish(sweep.turnBack());
    const current = run;
    void nextFrames().then(() => {
      if (current === run) void finish(sweep.reveal());
    });
  };
  const returnFromCache = (event: PageTransitionEvent) => {
    if (!event.persisted) return;
    reset();
    sweep.clear();
    phase = "idle";
  };
  const stopListening = onPageDrawn(() => void arrive());
  window.addEventListener("click", follow, true);
  window.addEventListener("popstate", goBack);
  window.addEventListener("pageshow", returnFromCache);
  return () => {
    reset();
    sweep.clear();
    stopListening();
    window.removeEventListener("click", follow, true);
    window.removeEventListener("popstate", goBack);
    window.removeEventListener("pageshow", returnFromCache);
  };
};