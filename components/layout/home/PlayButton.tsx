import type { FC } from "react";

const BUTTON = [
  "grid size-21 cursor-pointer place-items-center rounded-[26px_26px_26px_0] bg-lime text-ink",
  "[transition:border-radius_0.35s_var(--ease-studio),scale_0.2s] motion-reduce:transition-none",
  "hover:rounded-[26px_26px_0_26px] active:scale-94 motion-reduce:active:scale-none",
].join(" ");
const PlayButton: FC<{ label: string; onClick: () => void }> = ({ label, onClick }) => (
  <button type="button" aria-label={label} data-cursor-hold onClick={onClick} className={BUTTON}>
    <svg viewBox="0 0 24 24" aria-hidden="true" className="w-9"><path d="M7 4L20 12L7 20Z" fill="currentColor"/></svg>
  </button>
);
export default PlayButton;