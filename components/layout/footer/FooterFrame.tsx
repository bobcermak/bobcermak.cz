"use client";

import { useEffect, useRef, type FC, type ReactNode } from "react";
import { playFooter } from "@/lib/motion/footerScene";

const FooterFrame: FC<{ className: string; children: ReactNode }> = ({ className, children }) => {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => (ref.current ? playFooter(ref.current) : undefined), []);
  return <footer ref={ref} data-surface="dark" className={className}>{children}</footer>;
};
export default FooterFrame;