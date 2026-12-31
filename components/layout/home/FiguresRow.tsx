import type { FC } from "react";
import { shown } from "@/lib/sample";
import { FIGURES } from "@/types/homepage";
import SampleTag from "./SampleTag";

const ROW = "m-0 grid auto-cols-auto grid-flow-col justify-between gap-6 border-b-3 border-ink px-side py-6.5 font-text tracking-normal text-ink max-mid:grid-flow-row max-mid:justify-start max-mid:gap-3.5";
const FiguresRow: FC = () => (
  <dl data-figures className={ROW}>
    {shown(FIGURES).map(({ value, label, sample }) => (
      <div key={label} className="flex flex-row-reverse items-baseline justify-end gap-3.5">
        <dt className="text-[18px]/[1.35] font-semibold">
          {label}
          {sample && <SampleTag className="ml-3"/>}
        </dt>
        <dd className="m-0 font-heading text-[clamp(34px,4.4vw,68px)]/none font-semibold tracking-heading whitespace-nowrap">{value}</dd>
      </div>
    ))}
  </dl>
);
export default FiguresRow;