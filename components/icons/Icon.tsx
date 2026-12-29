import type { FC } from "react";
import { ICON_PATHS, type IconName } from "./paths";

type IconProps = {
  name: IconName;
  stroke?: number;
  className?: string;
};
const Icon: FC<IconProps> = ({ name, stroke = 2.4, className }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={stroke}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={className}
  >
    <path d={ICON_PATHS[name]}/>
  </svg>
);
export default Icon;