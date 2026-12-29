"use client";

import Link from "next/link";
import type { FC } from "react";
import BcMark from "@/components/brand/BcMark";
import { BRAND_NAME, BRAND_SUFFIX } from "@/types/brand";

type LogoProps = {
  onClick?: () => void;
};
const Logo: FC<LogoProps> = ({ onClick }: LogoProps) => (
  <Link
    href="/"
    onClick={onClick}
    aria-label={`${BRAND_NAME} ${BRAND_SUFFIX}, domů`}
    className="flex min-h-11 items-center gap-2 whitespace-nowrap text-ink"
  >
    <BcMark svgClassName="size-9 shrink-0" />
    <span className="flex flex-col">
      <span className="font-(family-name:--font-unbounded-next) text-[15px] font-semibold leading-none tracking-[-0.03em]">
        {BRAND_NAME}
      </span>
      <span className="mt-1 font-(family-name:--font-onest-next) text-[11px] font-medium leading-none">
        {BRAND_SUFFIX}
      </span>
    </span>
  </Link>
);
export default Logo;