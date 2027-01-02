"use client";

import { useLayoutEffect, useRef, type FC } from "react";
import { formatCzk } from "@/lib/formatCzk";
import { hopPrice } from "@/lib/motion/calculator";
import { countTo } from "@/lib/motion/countTo";

// The amount runs from the previous one and hops, screen readers get the final price elsewhere
const PriceNumber: FC<{ value: number }> = ({ value }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const shown = useRef(value);

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element || shown.current === value) return;
    const from = shown.current;
    hopPrice(element.closest("[data-amount]"), value > from);
    element.textContent = formatCzk(from);
    const running = countTo(value, from, (next) => {
      shown.current = next;
      element.textContent = formatCzk(next);
    });
    return () => void running?.kill();
  }, [value]);
  return <span ref={ref}>{formatCzk(value)}</span>;
};
export default PriceNumber;