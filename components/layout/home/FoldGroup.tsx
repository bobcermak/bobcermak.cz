"use client";

import { useRef, type FC, type ReactNode } from "react";
import { useGSAP } from "@gsap/react";
import { foldDetails } from "@/lib/motion/foldDetails";

type FoldGroupProps = { open: number; close: number; className?: string; children: ReactNode };
const FoldGroup: FC<FoldGroupProps> = ({ open, close, className, children }) => {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    if (ref.current) return foldDetails(ref.current, { open, close });
  }, [open, close]);
  return <div ref={ref} className={className}>{children}</div>;
};
export default FoldGroup;