import type { FC, SVGProps } from "react";
import { BC_PATH, BC_STROKE, BC_VIEWBOX } from "@/types/brand";

const BcMark: FC<SVGProps<SVGPathElement> & { svgClassName?: string }> = ({ svgClassName, ...path }) => (
  <svg viewBox={BC_VIEWBOX} aria-hidden="true" className={svgClassName}>
    <path
      {...path}
      d={BC_PATH}
      fill="none"
      stroke="currentColor"
      strokeWidth={BC_STROKE}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
export default BcMark;