import { moveScroll } from "@/lib/lenis";
import { gsap, MOTION_OK, MOUSE } from "./setup";

const DRIFT = 0.14;
// Lets the headline and the drawing leave a little faster than the page
export const driftWithScroll = (hero: HTMLElement, root: HTMLElement) => {
  const media = gsap.matchMedia();
  media.add(`${MOUSE} and ${MOTION_OK}`, () => {
    const parts = root.querySelectorAll(":scope > [data-parallax]");
    const title = hero.querySelector<HTMLElement>("[data-title]");
    gsap.to(parts, {
      y: () => -(title?.offsetHeight ?? 0) * DRIFT,
      ease: "none",
      scrollTrigger: { start: 0, end: () => window.innerHeight, scrub: true, invalidateOnRefresh: true },
    });
  });
  return () => media.revert();
};
// Holds the hero in place once its end is seen, the next section then slides over it
export const holdHero = (hero: HTMLElement) => {
  const cover = document.querySelector("[data-hero-cover]");
  const fit = () => {
    hero.style.top = `${Math.min(0, window.innerHeight - hero.offsetHeight)}px`;
  };
  const uncover = (event: FocusEvent) => {
    const target = event.target as HTMLElement;
    const box = target.getBoundingClientRect();
    if (!cover || !target.matches(":focus-visible") || box.bottom < cover.getBoundingClientRect().top) return;
    const place = box.top - hero.getBoundingClientRect().top;
    const uncovered = hero.offsetHeight - window.innerHeight;
    moveScroll(Math.max(0, Math.min(uncovered, place - window.innerHeight / 2)));
  };
  const size = new ResizeObserver(fit);
  size.observe(hero);
  window.addEventListener("resize", fit);
  hero.addEventListener("focusin", uncover);
  hero.setAttribute("data-held", "");
  fit();
  return () => {
    size.disconnect();
    window.removeEventListener("resize", fit);
    hero.removeEventListener("focusin", uncover);
    hero.removeAttribute("data-held");
    hero.style.top = "";
  };
};