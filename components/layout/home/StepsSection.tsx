import type { FC } from "react";
import { STEPS, STEPS_LEAD } from "@/types/homepage";
import SceneSection from "./SceneSection";

const LIST = "m-0 grid h-[clamp(680px,54vw,860px)] list-none grid-cols-5 grid-rows-2 p-0 max-mid:block max-mid:h-auto";
const ITEM = [
  "group/step relative z-2 pr-5.5 odd:row-start-1 odd:self-end odd:pb-16 even:row-start-2 even:self-start even:pt-17.5",
  "max-mid:p-0! max-mid:pb-9.5! max-mid:pl-14.5! *:transition-opacity *:duration-450 motion-reduce:*:transition-none group-data-live/steps:not-data-on:*:opacity-28",
].join(" ");
const ICON = [
  "group-data-live/steps:[stroke-dasharray:1_2] group-data-live/steps:[stroke-dashoffset:1] group-data-live/steps:[transition:stroke-dashoffset_0.3s]",
  "group-data-live/steps:group-data-on/step:[stroke-dashoffset:0] group-data-live/steps:group-data-on/step:[transition:stroke-dashoffset_0.9s_0.12s_var(--ease-studio)]",
].join(" ");
const COLUMNS = ["col-start-1", "col-start-2", "col-start-3", "col-start-4", "col-start-5"];
const StepsSection: FC = () => (
  <SceneSection scene="steps" id="postup" data-surface="dark" className="group/steps relative overflow-hidden bg-ink px-side py-[clamp(80px,9vw,140px)] font-text tracking-normal text-paper">
    <h2 className="font-heading text-h2/none font-semibold tracking-heading text-paper">Jak to půjde</h2>
    <p className="mt-5 text-[21px]/[1.5] text-on-dark">{STEPS_LEAD}</p>
    <div data-steps className="relative mt-5">
      <svg data-wave fill="none" aria-hidden="true" className="absolute top-0 left-0 size-full max-w-none overflow-visible">
        <path pathLength={1} strokeWidth={30} strokeLinecap="round" strokeLinejoin="round" className="stroke-lime"/>
        <g data-pencil className="hidden group-data-live/steps:block">
          <path d="M0 0L6 -22L44 -60L60 -44L22 -6Z" className="fill-paper"/>
          <path d="M0 0L6 -22L22 -6Z" className="fill-lime"/>
          <path d="M0 0L2.8 -10.4L10.4 -2.8Z" className="fill-ink"/>
        </g>
      </svg>
      <ol className={LIST}>
        {STEPS.map(({ name, mine, yours, drawing }, index) => (
          <li key={name} className={`${ITEM} ${COLUMNS[index]}`}>
            <svg viewBox="0 0 48 48" fill="none" strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="mb-3.5 block size-14.5 overflow-visible stroke-lime max-mid:mb-2 max-mid:size-11">
              <path pathLength={1} d={drawing} className={ICON}/>
            </svg>
            <h3 className="mb-2.5 font-heading text-[clamp(24px,2.35vw,40px)]/[1.05] font-semibold tracking-heading text-paper max-mid:text-[26px]">{name}</h3>
            <p className="mb-1.25 text-[18px]/[1.42] text-on-dark"><b className="text-paper">Já:</b> {mine}</p>
            <p className="mb-1.25 text-[18px]/[1.42] text-paper"><b>Vy:</b> {yours}</p>
          </li>
        ))}
      </ol>
    </div>
  </SceneSection>
);
export default StepsSection;