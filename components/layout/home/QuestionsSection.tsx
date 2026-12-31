import type { FC } from "react";
import StudioButton from "@/components/buttons/StudioButton";
import { CONTACT_SECTION_ID } from "@/types/contact";
import { QUESTIONS } from "@/types/questions";
import FoldGroup from "./FoldGroup";
import Highlight from "./Highlight";
import SceneSection from "./SceneSection";

const PLACE = [
  "relative grid grid-cols-[auto_minmax(0,min(46vw,760px))] items-start justify-center gap-x-[clamp(28px,4vw,72px)] gap-y-7.5 px-side",
  "pt-[clamp(60px,7vw,110px)] pb-[clamp(80px,10vw,150px)] font-text tracking-normal text-ink max-mid:grid-cols-1 max-mid:gap-6.5",
].join(" ");
const QUESTION = [
  "flex w-max max-w-full cursor-pointer list-none items-center gap-4.5 rounded-[26px_26px_26px_0] bg-fog py-5 pr-5.5 pl-7 [&::-webkit-details-marker]:hidden",
  "font-heading text-[clamp(19px,1.65vw,25px)]/[1.25] font-semibold tracking-[-0.03em] text-ink select-none data-lit:bg-lime",
  "[transition:background-color_0.25s,color_0.25s,border-radius_0.35s_var(--ease-studio)] motion-reduce:transition-none",
  "hover:rounded-[26px_26px_0_26px] hover:bg-lime unfolded:bg-ink unfolded:text-paper",
].join(" ");
const ANSWER = [
  "mt-2 mb-5.5 ml-[clamp(18px,3vw,48px)] w-max max-w-[min(100%,29em)] cursor-pointer rounded-[0_26px_26px_26px] bg-lime px-6.5 py-5 text-[21px]/[1.45] font-medium text-ink",
  "max-mid:max-w-[calc(100%-18px)] max-mid:px-5 max-mid:py-4.5 max-mid:text-[19px]",
].join(" ");
const QuestionsSection: FC = () => (
  <SceneSection scene="questions" id="otazky" data-surface="light" className={PLACE}>
    <div className="sticky top-27.5 max-mid:static">
      <h2 className="font-heading text-[clamp(46px,6.6vw,118px)]/[1.04] font-semibold tracking-heading max-mid:text-[min(14vw,72px)]">
        Časté <br/><Highlight>otázky</Highlight>
      </h2>
      <p className="mt-6.5 mb-4 text-[21px]/[1.5] text-ink max-mid:mt-4">Nenašli jste tu svoji?</p>
      <StudioButton href={`/#${CONTACT_SECTION_ID}`}>Zeptat se</StudioButton>
    </div>
    <FoldGroup open={340} close={260} className="grid grid-cols-[minmax(0,1fr)] gap-1.5">
      {QUESTIONS.map(({ question, answer }, index) => (
        <details key={question} data-fold="whole" open={index === 0} className="unscripted:[&::details-content]:[content-visibility:visible]">
          <summary data-row className={QUESTION}>
            {question}
            <svg viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth={3} aria-hidden="true" className="size-5.5 flex-none transition-[rotate] duration-350 ease-studio unfolded:rotate-45 motion-reduce:transition-none">
              <path d="M11 0V22M0 11H22"/>
            </svg>
          </summary>
          <p data-fold-body className={ANSWER}>{answer}</p>
        </details>
      ))}
    </FoldGroup>
  </SceneSection>
);
export default QuestionsSection;