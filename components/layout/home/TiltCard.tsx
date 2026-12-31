"use client";

import { useEffect, useRef, type FC, type ReactNode } from "react";
import SiteLink from "@/components/buttons/SiteLink";
import { tiltCard } from "@/lib/motion/tilt";

const LINK = [
  "relative block max-w-full py-6 transform-[rotate(-4deg)] transition-transform duration-600 ease-studio perspective-[1800px] motion-reduce:transition-none",
  "hover:transform-[rotate(-1deg)_scale(1.03)] data-lit:transform-[rotate(-1deg)_scale(1.03)]",
].join(" ");
type TiltCardProps = { href: string; label: string; className: string; children: ReactNode };
const TiltCard: FC<TiltCardProps> = ({ href, label, className, children }) => {
  const linkRef = useRef<HTMLAnchorElement>(null);
  const cardRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (linkRef.current && cardRef.current) return tiltCard(linkRef.current, cardRef.current);
  }, []);
  return (
    <SiteLink ref={linkRef} href={href} aria-label={label} data-row data-brush className={LINK}>
      <span ref={cardRef} className={`relative block transform-3d ${className}`}>{children}</span>
    </SiteLink>
  );
};
export default TiltCard;