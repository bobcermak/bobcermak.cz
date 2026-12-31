"use client";

import { useRef, type ChangeEvent, type FC, type ReactNode } from "react";
import { formatCzk } from "@/lib/calculator";
import { countTo } from "@/lib/motion/countTo";

// The price of the chosen plan runs from the previous one, the choice itself is done by the radios and CSS
const PlanPicker: FC<{ className: string; children: ReactNode }> = ({ className, children }) => {
  const ref = useRef<HTMLElement>(null);
  const shownPrice = useRef<number | null>(null);
  const stop = useRef<() => void>(() => {});
  const runPrice = (event: ChangeEvent<HTMLElement>) => {
    const prices = [...(ref.current?.querySelectorAll<HTMLElement>("[data-price]") ?? [])];
    const element = prices[Number((event.target as unknown as HTMLInputElement).dataset.plan)];
    if (!element) return;
    const goal = Number(element.dataset.price);
    const from = shownPrice.current ?? Number(prices[0].dataset.price);
    stop.current();
    const running = countTo(goal, from, (value) => {
      shownPrice.current = value;
      element.textContent = formatCzk(value);
    });
    stop.current = () => {
      running?.kill();
      element.textContent = formatCzk(goal);
    };
  };
  return (
    <section ref={ref} data-plans data-surface="lime" aria-label="Kolik stojí začít" onChange={runPrice} className={`group/plans ${className}`}>
      {children}
    </section>
  );
};
export default PlanPicker;