"use client";

import { useRef, type FC, type ReactNode } from "react";
import { useGSAP } from "@gsap/react";
import { rollZero } from "@/lib/motion/rollingZero";

const DigitsMotion: FC<{ children: ReactNode }> = ({ children }) => {
  const rootRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const digits = [...(rootRef.current?.querySelectorAll<SVGSVGElement>("[data-digit]") ?? [])];
    if (digits.length === 3) return rollZero(digits);
  }, []);
  return (
    <div ref={rootRef} className="absolute inset-0">
      {children}
    </div>
  );
};
export default DigitsMotion;