export const LEGEND = "mb-3.5 block text-[24px]/[1.25] font-extrabold text-ink outline-0!";
export const HELP = "mb-4.5 max-w-[34em] text-[18px]/[1.5] text-ink";
export const CARD = [
  "relative isolate block cursor-pointer overflow-hidden text-ink select-none",
  "[transition:background-color_0.2s,rotate_0.4s_var(--ease-jump),scale_0.4s_var(--ease-jump),translate_0.4s_var(--ease-jump)] motion-reduce:transition-none",
  "has-checked:cursor-default has-checked:bg-lime has-checked:inset-ring-lime has-disabled:cursor-default",
  "has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-3 has-[:focus-visible]:outline-ink",
  "lively:z-2 motion-reduce:lively:translate-none motion-reduce:lively:scale-none motion-reduce:lively:rotate-none",
].join(" ");
export const INPUT = "absolute inset-0 m-0 size-full cursor-[inherit] opacity-0";
export const JUMP = "lively:-translate-y-1 lively:scale-105 lively:-rotate-[1.4deg] even:lively:rotate-[1.4deg]";
export const BLOCKED = "has-disabled:border-2 has-disabled:border-dashed has-disabled:border-[#8b9182] has-disabled:bg-transparent has-disabled:inset-ring-0";