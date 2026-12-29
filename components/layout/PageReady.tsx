"use client";

import { useLayoutEffect, type FC } from "react";
import { usePathname } from "next/navigation";
import { reportPageDrawn } from "@/lib/pageDrawn";

const PageReady: FC = () => {
  const pathname = usePathname();

  useLayoutEffect(() => reportPageDrawn(), [pathname]);
  return null;
};
export default PageReady;