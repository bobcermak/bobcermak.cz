"use client";

import { useRef, type FC } from "react";
import { useGSAP } from "@gsap/react";
import { paintOf, startSketchCard } from "@/lib/motion/sketchCard";
import { SKETCHES } from "@/lib/motion/sketches";

const CARD = [
  "group/card m-0 overflow-hidden rounded-[clamp(28px,4.4vw,64px)] rounded-bl-none bg-lime",
  "p-[clamp(22px,3.4vw,52px)] pb-[clamp(18px,2.4vw,34px)]",
].join(" ");
const TAB = [
  "relative min-h-13 cursor-pointer rounded-option px-[clamp(11px,1.6vw,22px)] text-[clamp(17px,1.4vw,20px)] font-bold text-ink",
  "[transition:color_0.22s_0.06s] aria-pressed:text-lime group-not-data-ready/card:aria-pressed:bg-ink motion-reduce:transition-none",
].join(" ");
const BLOCK = "absolute top-0 left-0 hidden rounded-option bg-ink will-change-[transform,width] group-data-ready/card:block";
const SketchCard: FC = () => {
  const cardRef = useRef<HTMLElement>(null);

  useGSAP(() => {
    const card = cardRef.current;
    const drawing = card?.querySelector("svg");
    const block = card?.querySelector<HTMLElement>("[data-block]");
    if (!card || !drawing || !block) return;
    const [paint, ink] = [...drawing.children] as SVGGElement[];
    return startSketchCard({ card, drawing, paint, ink, tabs: [...card.querySelectorAll("button")], block });
  }, []);
  return (
    <figure ref={cardRef} data-surface="lime" className={CARD}>
      <svg
        viewBox="0 0 600 460"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
        role="img"
        aria-label={`Kreslený náčrt: ${SKETCHES[0].name}`}
        className="block w-full overflow-visible"
      >
        <g strokeWidth={84} className="stroke-paper" dangerouslySetInnerHTML={{ __html: `<g>${paintOf(SKETCHES[0].paint)}</g>` }}/>
        <g strokeWidth={11} className="stroke-ink" dangerouslySetInnerHTML={{ __html: `<g>${SKETCHES[0].ink}</g>` }}/>
      </svg>
      <div className="relative -ml-1 mt-[clamp(12px,1.8vw,26px)] flex flex-wrap">
        <span data-block aria-hidden="true" className={BLOCK}/>
        {SKETCHES.map(({ name }, index) => (
          <button key={name} type="button" aria-label={name} aria-pressed={index === 0} data-cursor-hold className={TAB}>
            <span aria-hidden="true">
              {[...name].map((letter, place) => <i key={place} className="inline-block not-italic">{letter}</i>)}
            </span>
          </button>
        ))}
      </div>
    </figure>
  );
};
export default SketchCard;