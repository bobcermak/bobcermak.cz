import { createPainting, lookOf, TOUCH_PACE } from "./scribble";

const SMALL = "(max-width: 900px), (hover: none)";
const SHOWN_SHARE = 0.42;
// Swaps the plain picture of a row for one that is painted once, when it arrives on the screen of a phone
export const paintOnArrival = (box: HTMLElement, svg: SVGSVGElement, src: string) => {
  const small = window.matchMedia(SMALL);
  let observer: IntersectionObserver | null = null;
  const build = () => {
    if (!small.matches || observer) return;
    const painting = createPainting(svg, lookOf(box, src), TOUCH_PACE);
    box.dataset.painted = "on";
    observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer?.disconnect();
        painting.paint().catch(() => {});
      },
      { threshold: SHOWN_SHARE }
    );
    observer.observe(box);
  };
  build();
  small.addEventListener("change", build);
  return () => {
    small.removeEventListener("change", build);
    observer?.disconnect();
    svg.replaceChildren();
    box.dataset.painted = "";
  };
};