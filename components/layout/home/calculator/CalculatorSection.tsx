import type { FC } from "react";
import Highlight from "@/components/layout/home/Highlight";
import SceneSection from "@/components/layout/home/SceneSection";
import { CALCULATOR_SECTION_ID } from "@/types/navigation";
import Calculator from "./Calculator";

const CalculatorSection: FC = () => (
  <SceneSection scene="questions" id={CALCULATOR_SECTION_ID} data-surface="light" aria-label="Kalkulačka ceny" className="px-side pt-[clamp(64px,7vw,110px)] pb-[clamp(56px,6vw,92px)] font-text leading-normal tracking-normal text-ink">
    <h2 className="mb-[clamp(20px,2.3vw,34px)] font-heading text-h2/[1.04] font-semibold tracking-heading">
      Spočítejte si <Highlight>cenu</Highlight>
    </h2>
    <Calculator/>
  </SceneSection>
);
export default CalculatorSection;