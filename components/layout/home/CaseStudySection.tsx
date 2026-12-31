import type { FC } from "react";
import Image from "next/image";
import StudioButton from "@/components/buttons/StudioButton";
import { isShown } from "@/lib/sample";
import { CASE_STUDY } from "@/types/caseStudy";
import { projectBySlug } from "@/types/projects";
import ClientVoice from "./ClientVoice";
import Highlight from "./Highlight";
import SampleTag from "./SampleTag";
import SceneSection from "./SceneSection";

const SCRIBBLE = [
  "M80 120C300 40 560 40 720 96C560 150 220 170 84 246C300 180 600 190 716 262C520 300 220 320 92 392",
  "C320 340 560 350 712 430C600 470 420 480 300 490",
].join("");
const FACT = "border-t-2 border-ink pt-4.5 pb-7.5";
const TERM = "mb-1.5 text-[22px]/[1.5] font-extrabold";
const CaseStudySection: FC = () => {
  if (!isShown(CASE_STUDY)) return null;
  const { title, highlight, problem, solution, growth, growthNote, review, storyHref, webHref, sample } = CASE_STUDY;
  const { picture, name } = projectBySlug("carelectronic");
  return (
    <SceneSection
      scene="caseStudy"
      data-case
      data-with-sample={sample || undefined}
      className="relative overflow-hidden px-side py-[clamp(80px,10vw,150px)] font-text tracking-normal text-ink"
    >
      <h2 className="font-heading text-h2/[1.02] font-semibold tracking-heading">{title} <Highlight>{highlight}</Highlight></h2>
      <div className="mt-[clamp(30px,4vw,60px)] grid grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] items-center gap-[clamp(30px,5vw,90px)] max-mid:grid-cols-1">
        <div data-case-picture className="relative isolate py-[clamp(20px,3vw,48px)]">
          <svg viewBox="0 0 800 560" fill="none" aria-hidden="true" className="absolute top-[-4%] left-[-3%] -z-1 h-[108%] w-[106%] max-w-none">
            <path pathLength={1} d={SCRIBBLE} strokeWidth={92} strokeLinecap="round" strokeLinejoin="round" className="stroke-lime"/>
          </svg>
          <Image src={picture.src} alt={`Web ${name} na notebooku a telefonu`} width={picture.width} height={picture.height} sizes="(max-width: 900px) 100vw, 60vw" className="block h-auto w-full"/>
        </div>
        <dl className="m-0 text-[20px]/[1.5]">
          <div className={FACT}><dt className={TERM}>Problém</dt><dd className="m-0">{problem}</dd></div>
          <div className={FACT}><dt className={TERM}>Řešení</dt><dd className="m-0">{solution}</dd></div>
          <div className={FACT}>
            <dt className={TERM}>Výsledek{sample && <SampleTag className="ml-3 align-middle"/>}</dt>
            <dd className="m-0">
              <b data-count={growth} className="mt-1 mb-2 block font-heading text-[clamp(44px,5.6vw,92px)]/none font-semibold tracking-heading whitespace-nowrap">
                +{growth.toLocaleString("cs")} %
              </b>
              {growthNote}
            </dd>
          </div>
        </dl>
      </div>
      <ClientVoice review={review}/>
      <div className="mt-9 flex flex-wrap gap-2.5">
        <StudioButton href={storyHref}>Celý příběh</StudioButton>
        <StudioButton href={webHref} variant="line">Prohlédnout web</StudioButton>
      </div>
    </SceneSection>
  );
};
export default CaseStudySection;