import type { FC } from "react";
import { formatCzk } from "@/lib/formatCzk";
import { BASES, PAGES } from "@/types/pricing";

const ALL = Array.from({ length: PAGES.max }, (_, index) => index + 1);
const SPOT = [
  "group/sheet relative row-start-1 -mx-0.75 cursor-pointer px-0.75 select-none has-checked:z-1 has-checked:cursor-default hover:z-2",
  "after:absolute after:inset-x-0 after:-top-4 after:-bottom-5 max-mid:-mx-0.5 max-mid:px-0.5 max-mid:after:hidden max-mid:nth-[n+8]:row-start-3",
].join(" ");
const SHEET = [
  "pointer-events-none relative grid aspect-3/4 min-h-13 w-full items-end rounded-[10px_10px_10px_0] pb-1.75 pl-2 font-heading text-[17px]/none font-semibold tracking-heading text-ink inset-ring-2 inset-ring-ink",
  "bg-[linear-gradient(var(--color-lime),var(--color-lime))] bg-size-[100%_0%] bg-bottom-left bg-no-repeat data-in:bg-size-[100%_100%]",
  "[transition:translate_0.4s_var(--ease-jump),rotate_0.4s_var(--ease-jump),scale_0.4s_var(--ease-jump)] motion-reduce:transition-none",
  "before:absolute before:inset-x-2 before:top-2.25 before:h-0.5 before:bg-current before:shadow-[0_5px_0_-0.2px_currentColor]",
  "group-has-checked/sheet:-translate-y-2.25 group-has-checked/sheet:shadow-[0_9px_0_-4px_var(--color-ink)] group-has-checked/sheet:inset-ring-3",
  "data-off:border-2 data-off:border-dashed data-off:border-[#8b9182] data-off:pb-1.25 data-off:pl-1.5 data-off:text-mute data-off:inset-ring-0 data-wanted:border-solid data-wanted:border-ink data-wanted:text-ink",
  "lively-in:-translate-y-3.75 lively-in:scale-112 lively-in:rotate-5 lively-before:-translate-y-1.75 lively-before:-rotate-3",
  "motion-reduce:translate-none! motion-reduce:scale-none! motion-reduce:rotate-none!",
  "group-has-[:focus-visible]/sheet:outline-3 group-has-[:focus-visible]/sheet:outline-offset-3 group-has-[:focus-visible]/sheet:outline-ink",
  "max-mid:aspect-auto max-mid:h-14.5 max-mid:min-h-0 max-mid:pl-1.5 max-mid:text-[16px]",
].join(" ");
const MARK = "row-start-2 mt-3.5 min-w-full border-t-2 border-ink pt-1.75 text-[15px]/[1.3] font-semibold whitespace-nowrap text-ink max-mid:mt-1 max-mid:mb-3.5 max-mid:pt-1.25";
const MARKS = {
  start: [
    { text: "v ceně START", place: "col-span-3" },
    { text: "s balíčkem BYZNYS", place: "col-span-9 text-right max-mid:col-start-4 max-mid:col-end-8 max-mid:text-left" },
  ],
  byznys: [
    { text: "v ceně", place: "col-span-7" },
    { text: `+ ${formatCzk(PAGES.fee8to11)} Kč`, place: "col-span-4 max-mid:row-start-4 max-mid:mb-0" },
    { text: `+ od ${formatCzk(PAGES.fee12)} Kč`, place: "col-span-1 justify-self-end text-right max-mid:col-span-3 max-mid:row-start-4 max-mid:mb-0 max-mid:text-left" },
  ],
};
const word = (pages: number) => (pages === 1 ? "stránka" : pages < 5 ? "stránky" : "stránek");
export const pagesText = (pages: number) => (pages >= PAGES.max ? `${PAGES.max} a víc stránek` : `${pages} ${word(pages)}`);

type SheetsProps = { base: "start" | "byznys"; pages: number; wanted: number; onPages: (pages: number) => void };
const Sheets: FC<SheetsProps> = ({ base, pages, wanted, onPages }) => (
  <div data-part="sheets" className="grid grid-cols-12 gap-x-1.5 max-mid:grid-cols-7 max-mid:gap-x-1.25">
    {ALL.map((count) => (
      <label key={count} className={SPOT}>
        <input type="radio" name="pages" value={count} checked={count === pages} aria-label={pagesText(count)} onChange={() => onPages(count)} className="absolute inset-0 m-0 size-full cursor-[inherit] opacity-0"/>
        <span aria-hidden="true" data-sheet data-in={count <= pages || undefined} data-off={count > BASES[base].maxPages || undefined} data-wanted={count === wanted || undefined} className={SHEET}>{count === PAGES.max ? `${count}+` : count}</span>
      </label>
    ))}
    {MARKS[base].map(({ text, place }) => <span key={text} aria-hidden="true" className={`${MARK} ${place}`}>{text}</span>)}
  </div>
);
export default Sheets;