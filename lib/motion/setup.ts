import gsap from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(CustomEase, ScrollTrigger);
  gsap.config({ units: { ...gsap.config().units, strokeDashoffset: "" } });
  ScrollTrigger.config({ limitCallbacks: true, ignoreMobileResize: true });
  CustomEase.create("studio", "0.45,0,0.15,1");
  CustomEase.create("ring", "0.55,0,0.2,1");
  CustomEase.create("lift", "0.3,0,0.6,1");
  CustomEase.create("dive", "0.5,0,0.9,0.7");
}
export const MOTION_OK = "(prefers-reduced-motion: no-preference)";
export const MOUSE = "(hover: hover) and (pointer: fine) and (min-width: 901px)";
export const motionAllowed = () => window.matchMedia(MOTION_OK).matches;
export { gsap, ScrollTrigger };