import type { FC } from "react";
import { needOf, optionOf, optionsOf, type Choice } from "@/lib/calculatorChoice";
import { NEEDS, type NeedId } from "@/types/needs";
import OptionCard from "./OptionCard";
import { JUMP, LEGEND } from "./styles";

const CHIP = `flex min-h-14 items-center rounded-option px-6 py-2 text-[18px]/[1.25] font-bold inset-ring-2 inset-ring-ink max-mid:px-4.5 max-mid:text-[17px] ${JUMP}`;
type NeedStepProps = { choice: Choice; onNeed: (need: NeedId, option: number) => void };
const NeedStep: FC<NeedStepProps> = ({ choice, onNeed }) => (
  <>
    <fieldset>
      <legend tabIndex={-1} data-part="need-title" className={LEGEND}>Co potřebujete?</legend>
      <div className="flex flex-wrap gap-2.5">
        {NEEDS.map(({ id, name }) => (
          <OptionCard key={id} type="radio" name="need" value={id} part={`need-${id}`} checked={id === choice.need} onPick={() => onNeed(id, 0)} className={CHIP}>
            {name}
          </OptionCard>
        ))}
      </div>
    </fieldset>
    <fieldset className="mt-7">
      <legend data-part="option-title" className={LEGEND}>Co přesně?</legend>
      <div className="flex flex-wrap gap-2.5">
        {optionsOf(needOf(choice)).map(({ option, index }) => (
          <OptionCard key={`${choice.need}-${index}`} type="radio" name="option" value={String(index)} part={`option-${choice.need}-${index}`} checked={index === choice.option} onPick={() => onNeed(choice.need, index)} className={CHIP}>
            {option.name}
          </OptionCard>
        ))}
      </div>
      <p data-part="option-text" className="mt-3.5 max-w-[34em] text-[19px]/[1.5] text-ink">{optionOf(choice).text}</p>
    </fieldset>
  </>
);
export default NeedStep;