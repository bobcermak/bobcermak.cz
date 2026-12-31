import type { FC, Ref } from "react";
import { PRICE_LABEL } from "@/types/navigation";
import { SERVICE_LINKS } from "@/types/serviceLinks";
import {
  HERO_ACTIONS, HERO_CALL, HERO_CALL_SHORT, HERO_DRAWING, HERO_FOOT, HERO_GRID, HERO_LEAD, HERO_LEAD_TEXT, HERO_SERVICE, HERO_SERVICE_ICON, HERO_SERVICES, HERO_TITLE,
} from "./heroLayout";
import { BARS, DRAWING_BOX, GROWTH, WINDOW_BAR, WINDOW_DOTS, WINDOW_EDGE } from "./windowDrawing";

const SHEET = [
  "absolute top-0 left-0 bg-ink text-paper [zoom:1.22] bg-size-[40px_40px]",
  "bg-[linear-gradient(rgb(198_255_26/0.16)_1px,transparent_1px),linear-gradient(90deg,rgb(198_255_26/0.16)_1px,transparent_1px)]",
].join(" ");
const PLAN = "outline-1 outline-offset-3 outline-lime/60 outline-dashed";
const PLAN_BUTTON = "flex min-h-14.5 items-center justify-center rounded-button border-2 border-dashed border-lime px-6.5 text-[17px]/[1.1] font-bold whitespace-nowrap text-lime max-mid:px-[clamp(8px,25vw-82px,20px)]";
const DISCOUNT = "fill-lime font-heading text-[76px] font-semibold tracking-[-0.04em]";
export type HeroResult = {
  growth: number;
  company?: string;
  sample?: boolean;
};
// Plan of the web that shows under the glass, it repeats the places of the hero
const HeroBlueprint: FC<{ ref: Ref<HTMLDivElement>; discount: boolean; result?: HeroResult }> = ({ ref, discount, result }) => (
  <div ref={ref} className={`${SHEET} ${HERO_GRID}`}>
    <p data-parallax data-blueprint-title className={`text-paper outline-2 -outline-offset-2 outline-lime/55 outline-dashed ${HERO_TITLE}`}>
      Vy podnikáte,<br/>kód a servery<br/>jsou na mně
    </p>
    <div data-parallax className={HERO_DRAWING}>
      <svg
        viewBox={`0 0 ${DRAWING_BOX.width} ${DRAWING_BOX.height}`}
        fill="none"
        strokeWidth={3}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-full max-w-none overflow-visible stroke-lime"
      >
        <path d={`${WINDOW_EDGE}${WINDOW_BAR}${WINDOW_DOTS}`}/>
        <path d="M48 88H190" strokeWidth={8}/>
        <path d={BARS} fillOpacity={0.9} className="fill-lime"/>
        <path d={GROWTH} strokeWidth={4} className="stroke-paper"/>
        <g stroke="none" className="fill-paper font-text font-bold">
          {discount && (
            <g data-discount textAnchor="middle">
              <text x={150} y={196} className={DISCOUNT}>-5 %</text>
              <text x={150} y={224} className="text-[16px]">Našli jste slevu, klikněte</text>
            </g>
          )}
          {result && (
            <g data-with-sample={result.sample || undefined}>
              <text x={640} y={112} className="fill-lime font-heading text-[40px] font-semibold tracking-[-0.04em]">+{result.growth.toLocaleString("cs")} %</text>
              <text x={642} y={140} data-sample={result.sample || undefined} className="text-[17px]">{result.company}{result.sample && ", ukázka"}</text>
            </g>
          )}
        </g>
      </svg>
    </div>
    <div className={HERO_FOOT}>
      <p className={`text-paper ${PLAN} ${HERO_LEAD_TEXT}`}>{HERO_LEAD}</p>
      <div className={HERO_ACTIONS}>
        <span className="flex gap-1 max-mid:flex-1">
          <span className={`${PLAN_BUTTON} max-mid:flex-1`}>{PRICE_LABEL}</span>
          <span className={`${PLAN_BUTTON} w-14.5`}/>
        </span>
        <span className={PLAN_BUTTON}>
          <span className="max-mid:hidden">{HERO_CALL}</span>
          <span className="mid:hidden">{HERO_CALL_SHORT}</span>
        </span>
      </div>
    </div>
    <ul className={`border-lime ${HERO_SERVICES}`}>
      {SERVICE_LINKS.map(({ slug, label, drawing }) => (
        <li key={slug} className={`text-paper ${PLAN}`}>
          <span className={HERO_SERVICE}>
            <svg viewBox="0 0 48 48" fill="none" strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round" className={`stroke-lime ${HERO_SERVICE_ICON}`}>
              <path d={drawing}/>
            </svg>
            {label}
          </span>
        </li>
      ))}
    </ul>
  </div>
);
export default HeroBlueprint;