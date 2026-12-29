import type { FC } from "react";
import { twMerge } from "tailwind-merge";
import BcMark from "@/components/brand/BcMark";

type LogoLoaderProps = {
  className?: string;
  label?: string;
};
const LogoLoader: FC<LogoLoaderProps> = ({ className, label = "Načítání" }) => (
  <div role="status" aria-label={label} className={twMerge("flex flex-col items-center justify-center", className)}>
    <BcMark
      svgClassName="size-18 text-ink"
      pathLength={1}
      strokeDasharray="1 2"
      className="motion-safe:animate-[bcDraw_2s_cubic-bezier(.45,0,.15,1)_infinite]"
    />
  </div>
);
export default LogoLoader;