import type { FC } from "react";

const SampleTag: FC<{ className?: string }> = ({ className = "" }) => (
  <span data-sample className={`inline-block w-max bg-lime px-2.5 py-0.75 font-text text-[16px]/[1.4] font-bold tracking-normal text-ink ${className}`}>Ukázka</span>
);
export default SampleTag;