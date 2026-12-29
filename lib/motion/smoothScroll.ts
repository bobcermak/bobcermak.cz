import Lenis from "lenis";
import { setLenis } from "@/lib/lenis";
import { gsap, ScrollTrigger } from "./setup";

export const startSmoothScroll = () => {
  const lenis = new Lenis({
    lerp: 0.085,
    wheelMultiplier: 1.05,
    smoothWheel: true,
    syncTouch: false,
    prevent: (node) => !!node.closest?.("dialog, textarea"),
  });
  const step = (time: number) => lenis.raf(time * 1000);
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add(step);
  setLenis(lenis);
  return () => {
    gsap.ticker.remove(step);
    setLenis(null);
    lenis.destroy();
  };
};