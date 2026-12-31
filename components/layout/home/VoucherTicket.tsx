import type { FC } from "react";
import { formatCzk } from "@/lib/calculator";
import { qrArt } from "@/lib/qrArt";
import { BC_PATH, BRAND_NAME } from "@/types/brand";
import { SAMPLE_VOUCHER, VOUCHER_MONTHS } from "@/types/voucher";

const NOTCH = "radial-gradient(circle 2.3cqw at 75%";
const MASK = `${NOTCH} 0, #0000 97%, #000) 0 0 / 100% 51% no-repeat, ${NOTCH} 100%, #0000 97%, #000) 0 100% / 100% 51% no-repeat`;
const MAIN = "relative flex flex-col justify-between overflow-hidden rounded-tl-[4cqw] bg-lime px-[4cqw] py-[3.6cqw] text-ink";
const STUB = [
  "relative flex flex-col items-center justify-end gap-[2cqw] overflow-hidden rounded-r-[4cqw] bg-ink px-[2.6cqw] py-[3.4cqw] text-lime",
  "before:absolute before:inset-y-[3.4cqw] before:left-0 before:border-l-[0.45cqw] before:border-dashed before:border-current before:opacity-55",
].join(" ");
const VALUE = "rounded-[2.4cqw_2.4cqw_2.4cqw_0] bg-ink px-[2.6cqw] pt-[1.9cqw] pb-[2.1cqw] font-heading text-[5cqw]/none font-semibold tracking-[-0.05em] whitespace-nowrap text-lime";
const code = qrArt(SAMPLE_VOUCHER.qr);
const validUntil = () => {
  const day = new Date();
  day.setMonth(day.getMonth() + VOUCHER_MONTHS);
  return day.toLocaleDateString("cs-CZ", { timeZone: "Europe/Prague" });
};
const Mark: FC<{ width: number; className: string }> = ({ width, className }) => (
  <svg viewBox="2 7 96 90" fill="none" strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d={BC_PATH}/>
  </svg>
);
// Bob's own voucher drawn in units of its width, so it looks the same at every size
const VoucherTicket: FC = () => (
  <div aria-hidden="true" className="@container absolute inset-0 drop-shadow-[0_22px_26px_rgb(11_12_10/0.2)]">
    <div className="absolute inset-0 grid grid-cols-[minmax(0,1fr)_25%] font-text tracking-normal" style={{ mask: MASK }}>
      <div className={MAIN}>
        <svg viewBox="0 0 420 300" fill="none" strokeLinecap="round" strokeLinejoin="round" className="absolute right-0 bottom-0 h-auto w-[24cqw] stroke-ink">
          <path strokeWidth={7} d="M460 340H4V31A27 27 0 0 1 31 4H460" className="fill-paper"/>
          <path strokeWidth={7} d="M4 50H460"/>
          <path strokeWidth={10} d="M31 28H31.1M53 28H53.1M75 28H75.1"/>
          <path strokeWidth={26} d="M44 246C96 116 150 116 176 176S250 268 292 170S380 70 460 96" className="stroke-lime"/>
        </svg>
        <div className="relative flex min-h-[5.6cqw] items-center gap-[1.4cqw] font-heading text-[2.5cqw]/[1.05] font-semibold tracking-[-0.03em]">
          <Mark width={14} className="w-[5.4cqw] flex-none stroke-ink"/>
          <span>{BRAND_NAME}<small className="mt-[0.4cqw] block font-text text-[1.8cqw]/[1.1] font-medium tracking-normal">Studio</small></span>
        </div>
        <div className="relative isolate font-heading text-[6.5cqw]/[1.13] font-semibold tracking-[-0.05em]">
          Co vám online<br/>chybí, to<br/>
          <span className="relative -z-1 -ml-[0.4cqw] rounded-[9cqw] bg-paper px-[1.6cqw] pb-[0.3cqw] leading-none">dostanete</span>
        </div>
        <div className="relative flex items-center gap-[1.6cqw]">
          <b className={VALUE}>{formatCzk(SAMPLE_VOUCHER.value)} Kč</b>
          <span className="max-w-[11.4cqw] text-[1.5cqw]/[1.35] font-semibold">na web, systém, AI, aplikaci nebo grafiku</span>
        </div>
      </div>
      <div className={STUB}>
        <Mark width={15} className="absolute top-[1.6cqw] right-[-15cqw] left-[2cqw] w-[38cqw] max-w-none stroke-lime"/>
        <div className="relative w-[17cqw] rounded-[2cqw_2cqw_2cqw_0] bg-paper px-[1.5cqw] pt-[1.5cqw] pb-[1.1cqw] text-center text-[1.55cqw]/[1.2] font-bold text-ink">
          <svg viewBox={`0 0 ${code.size} ${code.size}`} fill="currentColor" className="mb-[1cqw] block h-auto w-full">
            <path d={code.dots}/>
            <path fillRule="evenodd" d={code.rings}/>
            <path d={code.centres}/>
          </svg>
          {SAMPLE_VOUCHER.code}
        </div>
        <div className="relative text-center text-[1.65cqw]/[1.4] font-semibold">Platí do {validUntil()}</div>
      </div>
    </div>
  </div>
);
export default VoucherTicket;