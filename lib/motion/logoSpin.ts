import { introStarted } from "./intro";
import { MARK_DRAWN, MARK_WIPED } from "./markStroke";
import { motionAllowed } from "./setup";

const pick = <T extends Element>(root: Element, name: string) => [...root.querySelectorAll<T>(`[data-logo="${name}"]`)];
const NO_HOVER = "(hover: none), (max-width: 900px)";
const FIRST_PLAY_MS = 2600;
const RETURN_PLAY_MS = 250;
const JUMP_MS = 760;
const INK = "#0b0c0a";
const WRITE = "cubic-bezier(.4,0,.3,1)";
const RISE = "cubic-bezier(.2,.6,.4,1)";
const DROP = "cubic-bezier(.6,0,.8,.4)";
const wave = (letters: HTMLElement[], height: number, angle: number, start: number) =>
  letters.map((letter, index) =>
    letter.animate(
      [
        { transform: "none" },
        { transform: `translateY(${height}px) rotate(${index % 2 ? angle : -angle}deg) scale(1.14)`, offset: 0.4 },
        { transform: "none" },
      ],
      { duration: 620, delay: start + index * 38, easing: "cubic-bezier(.35,0,.35,1)" }
    )
  );
// On black the ink would vanish once the mark leaves the paint, so there it turns back to lime before the jump
const inkOff = (dark: boolean) => (dark ? { ink: 620, paint: { duration: 300, delay: 720 } } : { ink: 900, paint: { duration: 460, delay: 790 } });
// The mark runs out, is drawn again in ink over a paint stroke, jumps with a spin and the paint flies off
const spin = (logo: HTMLElement) => {
  const [mark] = pick<SVGSVGElement>(logo, "mark");
  const [line] = pick<SVGPathElement>(logo, "line");
  const [paint] = pick<SVGPathElement>(logo, "paint");
  pick(logo, "old").forEach((old) => old.remove());
  const [halo] = pick<SVGPathElement>(logo, "halo");
  const off = inkOff(!!logo.closest("[data-surface=dark]"));
  const jump = { duration: 780, delay: JUMP_MS };
  return [
    line.animate(MARK_WIPED, { duration: 200, easing: "ease-in" }),
    line.animate(MARK_DRAWN, { duration: 620, delay: 200, easing: WRITE }),
    line.animate([{ stroke: INK }, { stroke: INK, offset: 0.86 }, { stroke: "currentColor" }], { duration: off.ink, delay: 200 }),
    paint.animate([{ opacity: 1 }, { opacity: 1 }], { duration: 1120, delay: 130 }),
    paint.animate(MARK_DRAWN, { duration: 600, delay: 130, easing: WRITE }),
    paint.animate([{ strokeWidth: 34 }, { strokeWidth: 44, offset: 0.3 }, { strokeWidth: 0 }], {
      ...off.paint,
      easing: "ease-in-out",
      fill: "forwards",
    }),
    ...(halo ? [halo.animate([{ opacity: 0, offset: 0.12 }, { opacity: 0, offset: 0.78 }], { duration: 1250 })] : []),
    mark.animate([{ rotate: "0deg" }, { rotate: "-360deg" }], { ...jump, easing: "cubic-bezier(.45,.05,.25,1)" }),
    mark.animate(
      [
        { translate: "0 0", easing: RISE },
        { translate: "0 -13px", offset: 0.42, easing: DROP },
        { translate: "0 0", offset: 0.82, easing: RISE },
        { translate: "0 -3px", offset: 0.91, easing: DROP },
        { translate: "0 0" },
      ],
      jump
    ),
    mark.animate([{ scale: "1" }, { scale: "1.2" }, { scale: "1" }], { ...jump, easing: "ease-in-out" }),
    ...wave(pick(logo, "name"), -12, 15, JUMP_MS - 60),
    ...wave(pick(logo, "suffix"), 9, 24, JUMP_MS + 120),
    ...pick<HTMLElement>(logo, "drop").map((drop, index, drops) => {
      const angle = (index / drops.length) * Math.PI * 2 - 0.4;
      const distance = 40 + ((index * 13) % 22);
      const x = Math.cos(angle) * distance;
      const y = Math.sin(angle) * distance * 0.8;
      return drop.animate(
        [
          { transform: "translate(0,0) scale(0)", easing: "cubic-bezier(.1,.7,.4,1)" },
          { transform: `translate(${x}px,${y}px) scale(1.2)`, offset: 0.5, easing: "cubic-bezier(.5,0,.9,.5)" },
          { transform: `translate(${x * 1.15}px,${y + 26}px) scale(0)` },
        ],
        { duration: 760, delay: JUMP_MS + 40 + index * 8 }
      );
    }),
  ];
};
// Plays the logo on hover, or on a phone after the first view and each return to the top
export const attachLogoSpin = (logo: HTMLElement, playsAlone: boolean) => {
  let running: Animation[] = [];
  let far = false;
  let timer = 0;
  let alive = true;
  const introRuns = () => logo.getAnimations({ subtree: true }).some((animation) => animation instanceof CSSAnimation);
  const stop = () => {
    running.forEach((animation) => animation.cancel());
    running = [];
  };
  const play = () => {
    if (!alive || running.length || !motionAllowed() || introRuns()) return;
    running = spin(logo);
    Promise.allSettled(running.map((animation) => animation.finished)).then(() => alive && stop());
  };
  const playLater = (wait: number) => {
    window.clearTimeout(timer);
    timer = window.setTimeout(play, wait);
  };
  const watchTop = () => {
    if (window.scrollY > window.innerHeight) far = true;
    else if (far && window.scrollY < 8) {
      far = false;
      playLater(RETURN_PLAY_MS);
    }
  };
  logo.addEventListener("pointerenter", play);
  if (playsAlone && window.matchMedia(NO_HOVER).matches) {
    introStarted().then(() => alive && playLater(FIRST_PLAY_MS));
    window.addEventListener("scroll", watchTop, { passive: true });
  }
  return () => {
    alive = false;
    window.clearTimeout(timer);
    window.removeEventListener("scroll", watchTop);
    logo.removeEventListener("pointerenter", play);
    stop();
  };
};