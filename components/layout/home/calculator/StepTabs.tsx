import type { FC } from "react";
import type { StepId } from "@/lib/calculatorChoice";
import Scribble from "./Scribble";

const TAB = [
  "relative isolate min-h-11 cursor-pointer overflow-hidden rounded-field px-4.5 text-[18px] font-bold whitespace-nowrap text-mute max-mid:px-2.25 max-mid:text-[15px]",
  "[transition:color_0.2s,rotate_0.4s_var(--ease-jump),scale_0.4s_var(--ease-jump)] motion-reduce:transition-none",
  "aria-[current]:cursor-default aria-[current]:bg-lime aria-[current]:text-ink lively:scale-105 lively:-rotate-[1.4deg] lively:text-ink",
  "motion-reduce:lively:scale-none motion-reduce:lively:rotate-none",
].join(" ");
const NAMES = { need: "Základ", items: "Funkce", scope: "Rozsah", send: "Odeslat" };

type StepTabsProps = { steps: StepId[]; current: StepId; onStep: (step: StepId) => void };
const StepTabs: FC<StepTabsProps> = ({ steps, current, onStep }) => (
  <nav aria-label="Kroky kalkulačky" className="mb-5.5 flex flex-wrap gap-2 max-mid:-mx-1.5 max-mid:gap-0.5">
    {steps.map((step, index) => (
      <button key={step} type="button" data-part={`tab-${step}`} aria-current={step === current ? "step" : undefined} onClick={() => onStep(step)} className={TAB}>
        <Scribble/>
        {step !== "send" && `${index + 1}. `}
        {NAMES[step]}
        {step === "scope" && <span className="max-mid:hidden"> a péče</span>}
      </button>
    ))}
  </nav>
);
export default StepTabs;