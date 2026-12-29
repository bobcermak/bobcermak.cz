"use client";

import type { FC } from "react";
import { usePathname } from "next/navigation";
import { useGSAP } from "@gsap/react";
import { scrollToTarget, settleScroll } from "@/lib/lenis";
import { followPageLinks } from "@/lib/motion/pageLinks";
import { gsap, MOTION_OK, ScrollTrigger } from "@/lib/motion/setup";
import { startSmoothScroll } from "@/lib/motion/smoothScroll";
import { takeKeptPlace } from "@/lib/scrollPlace";
import { enterRoute } from "@/lib/visitedRoutes";

const HASH_WAIT_MS = 120;
const REFRESH_WAITS_MS = [500, 2000];
const SmoothScroll: FC = () => {
  const pathname = usePathname();

  useGSAP(() => {
    const media = gsap.matchMedia();
    media.add(MOTION_OK, startSmoothScroll);
    return () => media.revert();
  }, []);
  useGSAP(() => followPageLinks(), []);
  useGSAP(() => {
    document.documentElement.toggleAttribute("data-route-return", enterRoute(pathname));
    const refresh = () => ScrollTrigger.refresh();
    settleScroll();
    refresh();
    const timers = REFRESH_WAITS_MS.map((wait) => window.setTimeout(refresh, wait));
    const hash = takeKeptPlace(pathname) ? "" : window.location.hash.slice(1);
    timers.push(
      window.setTimeout(() => {
        const target = hash ? document.getElementById(hash) : null;
        if (target) scrollToTarget(target);
      }, HASH_WAIT_MS)
    );
    window.addEventListener("load", refresh);
    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
      window.removeEventListener("load", refresh);
    };
  }, { dependencies: [pathname], revertOnUpdate: true });
  return null;
};
export default SmoothScroll;