import { introStarted } from "./intro";
import { gsap, MOTION_OK } from "./setup";

const FIRST_ROLL_S = 3.35;
const REST_S = 1.4;
const SHORTEST_TRIP = 0.75;
// The zero of 404 keeps rolling away behind the right four until it leaves the screen and comes back from the left
export const rollZero = (digits: SVGSVGElement[]) => {
  const [left, zero, right] = digits;
  const media = gsap.matchMedia();
  media.add(MOTION_OK, () => {
    let visible = false;
    let timeline: gsap.core.Timeline | null = null;
    gsap.set(left, { transformOrigin: "16.5% 88.9%" });
    gsap.set(zero, { transformOrigin: "50% 50.7%" });
    gsap.set(right, { transformOrigin: "83.7% 88.9%" });
    const roll = (delay: number) => {
      const canvas = zero.parentElement!.getBoundingClientRect();
      const trip = Math.max(SHORTEST_TRIP, (window.innerWidth - canvas.left) / canvas.width - 0.32);
      const away = 1.1 * Math.cbrt(trip / SHORTEST_TRIP);
      const back = away + 0.1;
      timeline = gsap
        .timeline({ delay, paused: !visible, onComplete: () => roll(REST_S) })
        .to(zero, { xPercent: trip * 100, rotation: (560 * trip) / SHORTEST_TRIP, duration: away, ease: "power2.in" }, 0)
        .to(right, { rotation: 16, duration: 0.16 }, 0.42)
        .to(right, { rotation: 0, duration: 1, ease: "elastic.out(1,.3)" }, 0.58)
        .set(zero, { xPercent: -75, rotation: -560 }, away + 0.05)
        .to(zero, { xPercent: 0, rotation: 0, duration: 1.2, ease: "power3.out" }, back)
        .to(left, { rotation: -16, duration: 0.16 }, back + 0.22)
        .to(left, { rotation: 0, duration: 1, ease: "elastic.out(1,.3)" }, back + 0.38);
    };
    let alive = true;
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      timeline?.paused(!visible);
    });
    introStarted().then(() => {
      if (!alive) return;
      roll(FIRST_ROLL_S);
      observer.observe(zero.parentElement!);
    });
    return () => {
      alive = false;
      observer.disconnect();
      timeline?.revert();
    };
  });
  return () => media.revert();
};