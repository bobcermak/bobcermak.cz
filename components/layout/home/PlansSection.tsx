import type { FC } from "react";
import BrushText from "@/components/buttons/BrushText";
import StudioButton from "@/components/buttons/StudioButton";
import RisingText from "@/components/layout/scene/RisingText";
import { formatCzk } from "@/lib/calculator";
import { calculatorHref, optionPrice } from "@/lib/needs";
import { PLANS } from "@/types/homepage";
import { NEEDS } from "@/types/needs";
import PlanPicker from "./PlanPicker";

const PANELS = [
  "group-has-[[data-plan='0']:checked]/plans:block",
  "group-has-[[data-plan='1']:checked]/plans:block",
  "group-has-[[data-plan='2']:checked]/plans:block",
];
const PLACE = "relative isolate grid grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] items-end gap-10 bg-lime px-side py-[clamp(64px,8vw,120px)] font-text tracking-normal text-ink max-mid:grid-cols-1";
const NAME = [
  "relative block w-max cursor-pointer py-[0.02em] font-heading text-[clamp(29px,5.02vw,79px)]/none font-semibold tracking-heading text-ink/52 [--brush-paint:var(--color-paper)]",
  "[transition:color_0.25s] motion-reduce:transition-none max-mid:text-[9.24vw]",
  "hover:text-ink has-checked:text-ink has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-ink",
].join(" ");
const PlansSection: FC = () => {
  const plans = PLANS.map((plan) => {
    const need = NEEDS.find(({ id }) => id === plan.need)!;
    const option = need.options[plan.option];
    return { ...plan, href: calculatorHref(need, option), price: optionPrice(option)! };
  });
  return (
    <PlanPicker className={PLACE}>
      <fieldset className="m-0 border-0 p-0">
        <legend className="sr-only">V jaké fázi je váš podnik</legend>
        {plans.map(({ id, name }, index) => (
          <label key={id} className={NAME}>
            <input type="radio" name="plan" value={id} data-plan={index} defaultChecked={index === 0} className="sr-only"/>
            <BrushText>{name}</BrushText>
          </label>
        ))}
      </fieldset>
      <div aria-live="polite">
        {plans.map(({ id, text, href, price }, index) => (
          <div key={id} data-panel className={`hidden unscripted:mb-10 unscripted:block ${PANELS[index]}`}>
            <p className="mb-3.5 max-w-[26em] text-[20px]/[1.5] text-ink"><RisingText text={text}/></p>
            <p className="mb-10 font-heading text-[clamp(33.4px,4.14vw,64.2px)]/none font-semibold tracking-heading whitespace-nowrap text-ink tabular-nums">
              <span aria-hidden="true">{price.from && "od "}<span data-price={price.amount}>{formatCzk(price.amount)}</span> Kč</span>
              <span className="sr-only">{price.from && "od "}{formatCzk(price.amount)} Kč</span>
            </p>
            <StudioButton href={href} icon="calculator">Upravit v kalkulačce</StudioButton>
          </div>
        ))}
      </div>
    </PlanPicker>
  );
};
export default PlansSection;