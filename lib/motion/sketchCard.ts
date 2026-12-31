import { SKETCHES } from "./sketches";
import { gsap, motionAllowed, ScrollTrigger } from "./setup";

type CardParts = { card: HTMLElement; drawing: SVGSVGElement; paint: SVGGElement; ink: SVGGElement; tabs: HTMLButtonElement[]; block: HTMLElement };
const HOVER = "(hover: hover)";
const HOVER_WAIT_MS = 60;
const READY_AFTER = 1.25;
const DEPTH = { paint: -20, ink: 11 };
export const paintOf = (path: string) => `<path pathLength="1" d="${path}"/>`;
// Four drawings behind four tabs: the black block slides like a worm and the drawing comes alive under the mouse
export const startSketchCard = ({ card, drawing, paint, ink, tabs, block }: CardParts) => {
  const edges = { left: 0, right: 0, top: 0 };
  let current = 0;
  let chosen = false;
  let over = false;
  let ready = false;
  let wait = 0;
  let show: gsap.core.Timeline | null = null;
  let starting: gsap.core.Tween | null = null;
  const placeBlock = () => {
    block.style.transform = `translate(${edges.left}px,${edges.top}px)`;
    block.style.width = `${Math.max(20, edges.right - edges.left)}px`;
  };
  const slide = (index: number, now: boolean) => {
    const tab = tabs[index];
    const goal = { left: tab.offsetLeft, right: tab.offsetLeft + tab.offsetWidth, top: tab.offsetTop };
    block.style.height = `${tab.offsetHeight}px`;
    gsap.killTweensOf(edges);
    if (now || !motionAllowed()) {
      Object.assign(edges, goal);
      return placeBlock();
    }
    const forward = goal.left > edges.left;
    const quick = { duration: 0.3, ease: "power3.out", onUpdate: placeBlock };
    const late = { duration: 0.62, ease: "back.out(1.5)", onUpdate: placeBlock };
    gsap.to(edges, { left: goal.left, ...(forward ? late : quick) });
    gsap.to(edges, { right: goal.right, ...(forward ? quick : late) });
    gsap.to(edges, { top: goal.top, duration: 0.4, ease: "power3.out", onUpdate: placeBlock });
    gsap.fromTo(
      tab.querySelectorAll("i"),
      { y: 0, rotation: 0 },
      { keyframes: { y: [0, -11, 3, 0], rotation: [0, -12, 5, 0] }, duration: 0.55, stagger: 0.035, ease: "none", overwrite: true }
    );
  };
  const play = () => {
    if (show && ready && !show.isActive()) show.play(0);
  };
  const prepare = (index: number, box: Element, delay: number) => {
    show?.pause();
    starting?.kill();
    ready = false;
    if (!motionAllowed()) return;
    const timeline: gsap.core.Timeline = gsap.timeline({ paused: true, repeat: -1, repeatDelay: 0.45, onRepeat: () => void (over || timeline.pause(0)) });
    show = timeline;
    starting = gsap.delayedCall(delay, () => {
      SKETCHES[index].play(timeline, (key) => box.querySelector(`[data-part="${key}"]`));
      ready = true;
      if (over || !window.matchMedia(HOVER).matches) play();
    });
  };
  const draw = (index: number, first = false) => {
    if (index === current && !first) return;
    current = index;
    tabs.forEach((tab, place) => tab.setAttribute("aria-pressed", String(place === index)));
    drawing.setAttribute("aria-label", `Kreslený náčrt: ${SKETCHES[index].name}`);
    slide(index, first);
    const layers = [paint, ink].map((group, place) => {
      const old = [...group.children];
      const fresh = document.createElementNS("http://www.w3.org/2000/svg", "g");
      fresh.innerHTML = place ? SKETCHES[index].ink : paintOf(SKETCHES[index].paint);
      group.append(fresh);
      old.forEach((element) => {
        if (first || !motionAllowed()) return element.remove();
        gsap.killTweensOf(element);
        gsap.to(element, { opacity: 0, duration: 0.18, onComplete: () => element.remove() });
      });
      return fresh;
    });
    if (motionAllowed()) {
      const lines = layers[1].querySelectorAll("path");
      const share = 0.5 / lines.length;
      gsap.fromTo(layers[0].firstElementChild, { strokeDasharray: "1 2", strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.6, ease: "power1.inOut" });
      gsap.set(lines, { strokeDasharray: "1 2", strokeDashoffset: 1, opacity: 0 });
      lines.forEach((path, place) => {
        gsap.set(path, { opacity: 1, delay: 0.1 + place * share });
        gsap.to(path, { strokeDashoffset: 0, duration: 0.6, delay: 0.1 + place * share, ease: "power1.inOut" });
      });
    }
    prepare(index, layers[1], READY_AFTER);
  };
  const lean = (x: number, y: number) =>
    motionAllowed() && [{ group: paint, depth: DEPTH.paint }, { group: ink, depth: DEPTH.ink }]
      .forEach(({ group, depth }) => gsap.to(group, { x: x * depth, y: y * depth, duration: 0.7, ease: "power3", overwrite: "auto" }));
  const events = new AbortController();
  const { signal } = events;
  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => {
      chosen = true;
      if (index === current) play();
      else draw(index);
    }, { signal });
    tab.addEventListener("pointerenter", (event) => {
      if (event.pointerType === "touch") return;
      window.clearTimeout(wait);
      wait = window.setTimeout(() => {
        chosen = true;
        draw(index);
      }, HOVER_WAIT_MS);
    }, { signal });
    tab.addEventListener("pointerleave", () => window.clearTimeout(wait), { signal });
  });
  card.addEventListener("pointerenter", (event) => {
    if (event.pointerType === "touch") return;
    over = true;
    play();
  }, { signal });
  card.addEventListener("pointerleave", () => {
    over = false;
    lean(0, 0);
  }, { signal });
  card.addEventListener("pointermove", (event) => {
    if (event.pointerType === "touch") return;
    const { left, top, width, height } = card.getBoundingClientRect();
    lean(((event.clientX - left) / width) * 2 - 1, ((event.clientY - top) / height) * 2 - 1);
  }, { signal });
  const size = new ResizeObserver(() => slide(current, true));
  const tabRow = block.parentElement;
  if (tabRow) size.observe(tabRow);
  card.setAttribute("data-ready", "");
  slide(0, true);
  const forget = () => {
    chosen = false;
  };
  const scroll = motionAllowed()
    ? ScrollTrigger.create({
        trigger: card,
        start: "top 78%",
        end: "bottom 22%",
        onEnter: () => chosen || draw(0, true),
        onUpdate: ({ progress }) => chosen || draw(Math.min(SKETCHES.length - 1, Math.floor(progress * SKETCHES.length))),
        onLeave: forget,
        onLeaveBack: forget,
      })
    : null;
  return () => {
    events.abort();
    size.disconnect();
    scroll?.kill();
    show?.kill();
    starting?.kill();
    window.clearTimeout(wait);
    gsap.killTweensOf([edges, paint, ink]);
  };
};