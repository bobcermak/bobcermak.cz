import type { FC } from "react";
import type { PriceView } from "@/lib/priceView";
import PriceNumber from "./PriceNumber";

// The price a phone keeps at the bottom edge until the form ends
const PriceBar: FC<{ view: PriceView }> = ({ view: { lead, amount, from, totals } }) => (
  <div aria-hidden="true" data-surface="dark" data-price-bar className="sticky bottom-2.5 z-5 grid gap-2 rounded-[22px_22px_22px_0] bg-ink px-4.5 pt-3.25 pb-3.5 text-paper shadow-[0_0_0_3px_var(--color-paper)] mid:hidden">
    <div className="flex items-baseline justify-between gap-3 text-[16px]/[1.3]">
      <span>{lead}</span>
      {amount === null ? <span className="font-bold">po hovoru</span> : (
        <span data-amount className="origin-[100%_60%] font-heading text-[27px]/none font-semibold tracking-heading whitespace-nowrap max-[360px]:text-[23px]">
          {from && "od "}
          <PriceNumber value={amount}/> Kč
        </span>
      )}
    </div>
    {totals.length > 0 && (
      <div className="grid auto-cols-fr grid-flow-col gap-x-2.5 border-t border-dark-line pt-2 text-[16px]/[1.3] font-bold max-[380px]:text-[15px]">
        {totals.map(({ short, value, whole }) => (
          <span key={short} className={`whitespace-nowrap ${whole ? "text-right text-lime" : ""}`}>
            <small className={`block text-[14px] font-medium ${whole ? "" : "text-on-dark"}`}>{short}</small>
            {value}
          </span>
        ))}
      </div>
    )}
  </div>
);
export default PriceBar;