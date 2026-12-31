"use client";

import { useEffect, useRef, useState, type FC, type MouseEvent, type ReactNode } from "react";
import dynamic from "next/dynamic";
import { useGSAP } from "@gsap/react";
import StudioButton from "@/components/buttons/StudioButton";
import DiscountFound from "@/components/overlays/DiscountFound";
import { findDiscount, readSavedDiscount, saveDiscount } from "@/lib/discountStore";
import { driftWithScroll, holdHero, holdUnseen } from "@/lib/motion/heroStage";
import { introStarted } from "@/lib/motion/intro";
import { motionAllowed } from "@/lib/motion/setup";
import { showToast } from "@/lib/toast";
import { DISCOUNT_PERCENT } from "@/types/pricing";
import type { HeroResult } from "./HeroBlueprint";
import { HERO_GRID } from "./heroLayout";

const LENS_WAIT_MS = 800;
const SLOW_MS = 600;
const RETRY_MS = 200;
const NEAR = 30;
const HAVE_IT = `Slevu ${DISCOUNT_PERCENT} % už máte, čeká v kalkulačce.`;
const HeroLens = dynamic(() => import("./HeroLens"), { ssr: false });
const ROOT = [
  "relative isolate min-h-svh touch-pan-y touch-pinch-zoom overflow-clip bg-lime text-ink data-held:sticky",
  "[--scene:1.3s] max-mid:[--scene:0.8s]",
].join(" ");
const SECRET = [
  "pointer-events-none absolute top-19 left-1/2 z-9 -translate-x-1/2 opacity-0",
  "focus-within:pointer-events-auto focus-within:opacity-100",
].join(" ");
const wait = (time: number) => new Promise<void>((resolve) => window.setTimeout(resolve, time));
const dialogOpen = () => !!document.querySelector("dialog[open]");
const pageLoaded = () =>
  new Promise<void>((resolve) => {
    if (document.readyState === "complete") resolve();
    else window.addEventListener("load", () => resolve(), { once: true });
  });
// The discount is hit only when the glass is really over it
const hitsDiscount = (hero: HTMLElement, x: number, y: number) => {
  const glass = hero.querySelector("[data-glass]")?.getBoundingClientRect();
  const prize = hero.querySelector("[data-discount]")?.getBoundingClientRect();
  if (!glass || !prize) return false;
  const near = Math.hypot(x - glass.left - glass.width / 2, y - glass.top - glass.height / 2) < glass.width * 0.8;
  return near && x > prize.left - NEAR && x < prize.right + NEAR && y > prize.top - NEAR && y < prize.bottom + NEAR;
};
type HeroSceneProps = {
  discount: boolean;
  result?: HeroResult;
  opening: ReactNode;
  children: ReactNode;
};
const HeroScene: FC<HeroSceneProps> = ({ discount, result, opening, children }) => {
  //Hooks
  const rootRef = useRef<HTMLElement>(null);
  const busyRef = useRef<boolean>(false);
  const [lens, setLens] = useState<boolean>(false);
  const [busy, setBusy] = useState<boolean>(false);
  const [found, setFound] = useState<boolean>(false);

  useGSAP(() => {
    const hero = rootRef.current;
    if (!hero) return;
    const stops = [holdHero(hero), holdUnseen(hero), driftWithScroll(hero, hero)];
    return () => stops.forEach((stop) => stop());
  }, []);
  useEffect(() => {
    let here = true;
    const seenBefore = document.documentElement.hasAttribute("data-route-return") || !motionAllowed();
    Promise.all([pageLoaded(), introStarted().then(() => (seenBefore ? null : wait(LENS_WAIT_MS)))]).then(() => here && setLens(true));
    return () => {
      here = false;
    };
  }, []);
  const find = async () => {
    if (busyRef.current || dialogOpen()) return;
    if (readSavedDiscount()) return showToast(HAVE_IT);
    busyRef.current = true;
    setBusy(true);
    const slow = window.setTimeout(() => showToast("Moment, vyzvedávám slevu."), SLOW_MS);
    const code = await findDiscount();
    window.clearTimeout(slow);
    if (code) saveDiscount(code);
    while (rootRef.current && dialogOpen()) await wait(RETRY_MS);
    if (!rootRef.current) return;
    busyRef.current = false;
    setBusy(false);
    if (code) setFound(true);
    else showToast("Slevu se nepodařilo vyzvednout. Zkuste to prosím znovu.");
  };
  const handleClick = (event: MouseEvent<HTMLElement>) => {
    if (!discount || (event.target as Element).closest("a, button")) return;
    if (hitsDiscount(event.currentTarget, event.clientX, event.clientY)) find();
  };
  return (
    <>
      <section ref={rootRef} id="hero" data-hero data-surface="lime" aria-label="Úvod" onClick={handleClick} className={`${ROOT} ${HERO_GRID}`}>
        {opening}
        {discount && (
          <div className={SECRET}>
            <StudioButton type="button" busy={busy} onClick={find}>{`Vyzvednout skrytou slevu ${DISCOUNT_PERCENT} %`}</StudioButton>
          </div>
        )}
        {children}
        {lens && <HeroLens discount={discount} result={result}/>}
      </section>
      {found && <DiscountFound onClose={() => setFound(false)}/>}
    </>
  );
};
export default HeroScene;