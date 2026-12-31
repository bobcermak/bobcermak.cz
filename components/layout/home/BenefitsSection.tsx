import type { FC } from "react";
import { BENEFITS } from "@/types/homepage";
import SceneSection from "./SceneSection";

const FRAME = [
  "group-data-moving/benefits:sticky group-data-moving/benefits:top-0 group-data-moving/benefits:flex group-data-moving/benefits:h-svh group-data-moving/benefits:flex-col",
  "group-data-moving/benefits:items-start group-data-moving/benefits:justify-center group-data-moving/benefits:gap-[min(2.5vh,24px)] group-data-moving/benefits:overflow-clip group-data-moving/benefits:pt-19",
].join(" ");
const LINE = [
  "relative isolate px-side font-heading text-[clamp(52px,10vw,150px)]/[1.1] font-semibold tracking-heading text-ink max-mid:text-[max(10vw,min(52px,13.4vw))]/[1.1]",
  "group-data-moving/benefits:w-max group-data-moving/benefits:flex-none group-data-moving/benefits:pt-[0.08em] group-data-moving/benefits:pb-[0.14em]",
  "group-data-moving/benefits:text-[clamp(112px,min(14vw,18.5vh),290px)] group-data-moving/benefits:whitespace-nowrap group-data-moving/benefits:will-change-transform",
].join(" ");
const BenefitsSection: FC = () => (
  <SceneSection
    scene="benefits"
    data-benefits
    aria-label="Na co se můžete spolehnout"
    className="group/benefits relative py-[clamp(90px,12vw,190px)] tracking-normal data-moving:py-0"
  >
    <div className={FRAME}>
      {BENEFITS.map((text) => (
        <p key={text} data-line className={LINE}>
          {text}
          <svg fill="none" aria-hidden="true" className="absolute top-0 left-0 -z-1 hidden size-full max-w-none overflow-visible group-data-moving/benefits:block">
            <path pathLength={1} strokeLinecap="round" strokeDasharray="1 2" strokeDashoffset={1} className="stroke-lime"/>
          </svg>
        </p>
      ))}
    </div>
  </SceneSection>
);
export default BenefitsSection;