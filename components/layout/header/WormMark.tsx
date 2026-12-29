import type { FC, Ref } from "react";

const RESTING_BODY = "M8.2 30.1L9.3 31.8L10.5 33.5L12.1 34.8L14.4 35.2L16.4 34.3L17.9 32.8L19.0 31.1L20.1 29.4L21.0 27.9L21.7 27.0L21.9 26.8L21.6 26.8L22.0 27.1L22.8 28.2L23.8 29.8L24.8 31.5L26.0 33.2L27.5 34.6L29.8 35.3L31.9 34.5L33.4 33.1L34.6 31.4L35.7 29.7L36.6 28.1L37.6 26.9L37.4 27.1L34.5 24.1L34.3 24.3L33.2 25.7L32.1 27.4L31.1 29.1L30.2 30.4L29.6 31.0L29.7 31.1L29.8 31.0L29.2 30.5L28.4 29.2L27.3 27.5L26.2 25.8L25.0 24.2L23.2 22.9L20.9 22.8L19.0 23.8L17.6 25.4L16.5 27.1L15.5 28.8L14.5 30.2L13.9 31.0L13.8 31.1L14.1 31.1L13.6 30.6L12.7 29.5L11.7 27.9Z";
const RESTING_TIP = "translate(37.2 24.0) rotate(-54.4)";
export const WORM_BUTTON = [
  "grid size-14.5 cursor-pointer place-items-center rounded-button max-mid:size-13",
  "[transition:background_0.2s,color_0.2s,border-radius_0.4s_var(--ease-studio)] hover:rounded-button-hover motion-reduce:transition-none",
].join(" ");
const WormMark: FC<{ ref: Ref<SVGSVGElement> }> = ({ ref }) => (
  <svg ref={ref} viewBox="0 0 58 58" fill="none" aria-hidden="true" className="size-full overflow-visible">
    <path d={RESTING_BODY} fill="currentColor" stroke="currentColor" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round"/>
    <g transform={RESTING_TIP}>
      <path fill="#ffffff" d="M-1 -4.4L10 0L-1 4.4Z"/>
      <path fill="currentColor" d="M5.6 -1.76L10 0L5.6 1.76Z"/>
    </g>
  </svg>
);
export default WormMark;