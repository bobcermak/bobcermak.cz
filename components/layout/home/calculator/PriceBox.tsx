import type { CSSProperties, FC, ReactNode } from "react";
import { formatCzk } from "@/lib/formatCzk";
import type { PriceView } from "@/lib/priceView";
import PriceNumber from "./PriceNumber";

const COLUMN = [
  "sticky top-26 z-5 flex min-w-0 flex-col self-start border-t-3 border-ink pt-4.5 text-ink [@media(max-height:760px)]:top-21",
  "max-mid:relative max-mid:top-0 max-mid:border-0 max-mid:pt-1",
].join(" ");
const AMOUNT = "w-max origin-[0_60%] font-heading text-[length:min(8.4vw,calc(100cqw/var(--chars)/0.8),118px)]/[1] font-semibold tracking-heading whitespace-nowrap";
const ROW = "flex justify-between gap-5";
const textOf = (amount: number, from: boolean) => `${from ? "od " : ""}${formatCzk(amount)} Kč`;
export const spokenPrice = ({ lead, amount, from, note, totals }: PriceView) =>
  [amount === null ? "" : `${lead} ${textOf(amount, from)}`, ...totals.map(({ label, value }) => `${label} ${value}`), note].filter(Boolean).join(". ");

type PriceBoxProps = { view: PriceView; old?: number; children: ReactNode };
const PriceBox: FC<PriceBoxProps> = ({ view, old, children }) => {
  const { lead, amount, from, note, totals, rows } = view;
  return (
    <div data-column data-price-column className={COLUMN}>
      <p role="status" className="sr-only">{spokenPrice(view)}</p>
      <div className="@container max-mid:hidden">
        <p data-part="price-lead" aria-hidden="true" className="w-max text-[18px]/[1.5] text-ink">{lead}</p>
        {old !== undefined && (
          <p data-part="price-old" className="mt-2.5 mb-1 w-max">
            <span className="sr-only">Původně </span>
            <s className="relative font-heading text-[24px]/none font-semibold tracking-heading text-mute no-underline">
              {formatCzk(old)} Kč
              <svg viewBox="0 0 100 14" preserveAspectRatio="none" fill="none" aria-hidden="true" className="absolute top-[30%] -left-1.5 h-3.5 w-[calc(100%+12px)] stroke-ink">
                <path pathLength={1} d="M3 9C25 6 48 4 97 5C70 7 50 9 30 11" strokeWidth={3.4} strokeLinecap="round" className="animate-draw motion-reduce:animate-none"/>
              </svg>
            </s>
          </p>
        )}
        {amount !== null && (
          <p data-amount aria-hidden="true" style={{ "--chars": textOf(amount, from).length } as CSSProperties} className={`${AMOUNT} text-ink`}>
            {from && "od "}
            <PriceNumber value={amount}/> Kč
          </p>
        )}
      </div>
      {note && <p data-part="price-note" className="mt-2 text-[18px]/[1.45] text-ink">{note}</p>}
      {totals.length > 0 && (
        <dl className="mt-4.5 text-[18px]/[1.5] max-mid:hidden">
          {totals.map(({ label, value, whole }) => (
            <div key={label} data-part={`total-${label}`} className={`${ROW} ${whole ? "mt-2.25 rounded-field bg-ink px-4.5 py-3.25 text-paper" : "py-1.25"}`}>
              <dt>{label}</dt>
              <dd className="font-bold whitespace-nowrap">{value}</dd>
            </div>
          ))}
        </dl>
      )}
      {rows.length > 0 && (
        <div className="max-mid:order-3 max-mid:mt-6.5 mid:mt-4">
          <p data-part="rows-title" className="mb-2.5 text-[18px]/[1.3] font-bold text-ink mid:sr-only">Z čeho se cena skládá</p>
          <ul className="list-none!">
            {rows.map(({ label, value, saving }) => (
              <li key={label} data-part={`row-${label}`} className={`${ROW} border-t border-[#c9cdc3] py-2.25! text-[17px]/[1.4]! font-semibold! text-ink! [@media(max-height:760px)]:py-1.5!`}>
                <span>{label}</span>
                <span className={`whitespace-nowrap ${saving ? "bg-lime px-1.75" : ""}`}>{value}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
      {children}
    </div>
  );
};
export default PriceBox;