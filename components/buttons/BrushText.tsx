import type { FC, ReactNode } from "react";

const TEXT = [
  "relative isolate inline-block origin-[0_60%]",
  "[transition:color_0.32s_0.1s,rotate_0.5s_var(--ease-brush),scale_0.5s_var(--ease-brush)] motion-reduce:transition-none",
  "link-hover:-rotate-[1.6deg] link-hover:scale-103 link-hover:text-ink",
  "motion-reduce:link-hover:scale-none motion-reduce:link-hover:rotate-none motion-reduce:link-hover:text-inherit",
  "motion-reduce:link-hover:underline motion-reduce:link-hover:decoration-[0.07em] motion-reduce:link-hover:underline-offset-[0.12em]",
].join(" ");
const PAINT = [
  "before:pointer-events-none before:absolute before:-z-1 before:inset-[var(--brush-inset,-0.1em_-10%_-0.06em)]",
  "before:bg-[var(--brush-paint,var(--color-lime))] before:mask-(--brush) before:mask-size-[100%_100%] before:mask-no-repeat",
  "before:[clip-path:inset(0_0_0_100%)] before:[transition:clip-path_0.5s_var(--ease-brush)]",
  "link-hover:before:animate-brush link-hover:before:[clip-path:inset(0)] link-hover:before:transition-none",
  "motion-reduce:link-hover:before:hidden",
].join(" ");
const BrushText: FC<{ children: ReactNode }> = ({ children }) => <span data-brush className={`${TEXT} ${PAINT}`}>{children}</span>;
export default BrushText;