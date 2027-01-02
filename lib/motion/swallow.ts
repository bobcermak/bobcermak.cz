import { gsap, motionAllowed } from "./setup";

const BITE = 0.44;
const STAGGER = 0.075;
const FIRST_PACE = 0.55;
type SwallowOptions = {
  nav: HTMLElement;
  mouth: HTMLElement;
  shift: () => number;
  startHidden: boolean;
  onGulp: () => void;
};
// Sends the header links one after another into the menu button, reversed it spits them out
export const createSwallow = ({ nav, mouth, shift, startHidden, onGulp }: SwallowOptions) => {
  const links = [...nav.children] as HTMLElement[];
  let timeline: gsap.core.Timeline | null = null;
  let hidden = startHidden;
  let first = startHidden;

  const gulp = () => {
    onGulp();
    gsap.fromTo(
      mouth,
      { scaleX: 1, scaleY: 1 },
      { keyframes: { scaleX: [1, 1.16, 0.94, 1], scaleY: [1, 0.9, 1.08, 1] }, duration: 0.26, ease: "power1.out", overwrite: true }
    );
  };
  const build = () => {
    const progress = timeline?.progress() ?? (hidden ? 1 : 0);
    timeline?.revert();
    timeline = null;
    nav.style.visibility = hidden && progress === 1 ? "hidden" : "";
    if (!motionAllowed() || !nav.offsetWidth) return void (nav.style.visibility = hidden ? "hidden" : "");
    const next = gsap.timeline({
      paused: true,
      onComplete: () => void (nav.style.visibility = "hidden"),
    });
    links.forEach((link, index) => {
      const x = mouth.offsetLeft + mouth.offsetWidth / 2 - nav.offsetLeft - link.offsetLeft - link.offsetWidth / 2 - shift();
      const y = mouth.offsetTop + mouth.offsetHeight / 2 - nav.offsetTop - link.offsetTop - link.offsetHeight / 2;
      const start = (links.length - 1 - index) * STAGGER;
      next
        .to(link, { x: -7, y: -7, rotation: -5, duration: BITE * 0.26, ease: "lift" }, start)
        .to(link, { x: x * 0.8, y: y - 9, rotation: 12, scale: 0.6, duration: BITE * 0.58, ease: "dive" }, start + BITE * 0.26)
        .to(link, { x, y, rotation: 30, scale: 0.08, opacity: 0, duration: BITE * 0.16, ease: "none" }, start + BITE * 0.84)
        .call(gulp, undefined, start + BITE - 0.04);
    });
    next.progress(progress, true);
    timeline = next;
    if (hidden && progress < 1) next.play();
    if (!hidden && progress > 0) next.reverse();
  };
  const setHidden = (value: boolean) => {
    if (value === hidden) return;
    hidden = value;
    if (!timeline || !motionAllowed()) {
      timeline?.pause().progress(value ? 1 : 0, true);
      return void (nav.style.visibility = value ? "hidden" : "");
    }
    nav.style.visibility = "";
    timeline.timeScale(first ? FIRST_PACE : 1);
    first = false;
    if (value) timeline.play();
    else timeline.reverse();
  };
  build();
  return {
    setHidden,
    rebuild: build,
    destroy: () => {
      timeline?.revert();
      gsap.killTweensOf(mouth);
      nav.style.visibility = "";
    },
  };
};