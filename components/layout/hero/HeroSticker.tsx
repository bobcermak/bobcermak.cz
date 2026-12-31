import type { FC } from "react";

const PAPER = [
  "pointer-events-none absolute top-[clamp(96px,13vh,150px)] right-[clamp(28px,5vw,90px)] z-1 flex rotate-7 animate-stick items-center gap-3.5",
  "[animation-delay:calc(var(--scene)+1s)] motion-reduce:animate-none rounded-[20px_20px_0_20px] border-3 border-ink bg-paper py-4 pr-7.5 pl-4.5 [--fold:30px]",
  "font-heading text-[length:clamp(16px,1.35vw,22px)]/[1.18] font-semibold tracking-[-0.04em] text-ink",
  "[clip-path:polygon(-9px_-9px,calc(100%+9px)_-9px,calc(100%+9px)_calc(100%-var(--fold)-9px),calc(100%-var(--fold)-9px)_calc(100%+9px),-9px_calc(100%+9px))]",
  "max-mid:relative max-mid:top-auto max-mid:right-0 max-mid:col-start-1 max-mid:row-start-4 max-mid:mt-[clamp(20px,20.6svh-112px,62px)] max-mid:self-start max-mid:justify-self-end",
  "max-mid:gap-2.25 max-mid:border-2 max-mid:py-2.25 max-mid:pr-5 max-mid:pl-2.75 max-mid:text-[15px]/[1.18] max-mid:[--fold:22px]",
].join(" ");
const FOLD = [
  "after:absolute after:-right-0.75 after:-bottom-0.75 after:size-(--fold) after:rounded-tl-[9px] after:border-t-3 after:border-l-3 after:border-ink",
  "after:bg-[linear-gradient(135deg,var(--color-fog)_calc(50%-5px),var(--color-ink)_calc(50%-4.5px))]",
  "max-mid:after:-right-0.5 max-mid:after:-bottom-0.5 max-mid:after:border-t-2 max-mid:after:border-l-2",
].join(" ");
const HeroSticker: FC = () => (
  <div data-sticker aria-hidden="true" className={`${PAPER} ${FOLD}`}>
    <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth={5} strokeLinecap="round" className="size-9.5 flex-none max-mid:size-6.25">
      <path pathLength={1} className="animate-draw [animation-delay:calc(var(--scene)+1.3s)] motion-reduce:animate-none" d="M20 6A14 14 0 1 0 20.1 6M30 30L43 43"/>
    </svg>
    <span>Hledejte lupou,<br/>něco tu je</span>
  </div>
);
export default HeroSticker;