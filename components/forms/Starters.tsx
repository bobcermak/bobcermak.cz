import type { FC } from "react";
import type { Starter } from "./useStarter";

const CHIP = [
  "relative isolate min-h-11 cursor-pointer overflow-hidden rounded-[15px_15px_15px_0] border-2 px-3.75 text-[16px] font-bold",
  "[transition:color_0.2s,border-color_0.2s,rotate_0.4s_var(--ease-jump)] hover:-rotate-2 motion-reduce:transition-none",
  "before:absolute before:inset-0 before:-z-1 before:bg-lime before:[clip-path:inset(0_100%_0_0)] before:[transition:clip-path_0.34s_cubic-bezier(0.5,0,0.2,1)] motion-reduce:before:transition-none",
  "hover:text-ink hover:before:[clip-path:inset(0)] active:text-ink active:before:[clip-path:inset(0)]",
  "focus-visible:text-ink focus-visible:before:[clip-path:inset(0)]",
].join(" ");
const EDGE = {
  dark: "border-[#8b9182] hover:border-lime active:border-lime focus-visible:border-lime",
  light: "border-ink",
};
const ONE_ROW = "mid:flex-wrap max-mid:-mx-4.5 max-mid:overflow-x-auto max-mid:px-4.5 max-mid:py-1 max-mid:[scrollbar-width:none] [&>button]:flex-none";

export type Surface = keyof typeof EDGE;
type StartersProps = { starters: Starter[]; surface: Surface; oneRow?: boolean; onPick: (text: string) => void };
const Starters: FC<StartersProps> = ({ starters, surface, onPick, oneRow }) => (
  <div className={`flex gap-2 ${oneRow ? ONE_ROW : "flex-wrap"}`}>
    {starters.map(({ label, text }) => (
      <button key={label} type="button" onClick={() => onPick(text)} className={`${CHIP} ${EDGE[surface]}`}>{label}</button>
    ))}
  </div>
);
export default Starters;