import type { FC } from "react";
import BrushText from "@/components/buttons/BrushText";
import SiteLink from "@/components/buttons/SiteLink";
import { SERVICE_LINKS, serviceHref } from "@/types/serviceLinks";
import { HERO_SERVICE, HERO_SERVICE_ICON, HERO_SERVICES } from "./heroLayout";

const ICON = "transition-[scale,rotate] duration-350 ease-studio link-hover:scale-118 link-hover:-rotate-6 motion-reduce:transition-none";
const DRAWN = "animate-draw [animation-duration:0.7s] [animation-timing-function:var(--ease-stroke)] motion-reduce:animate-none";
const RULE = "before:absolute before:-top-0.75 before:inset-x-0 before:h-0.75 before:origin-left before:animate-stretch before:bg-ink before:[animation-delay:calc(var(--scene)+0.1s)] motion-reduce:before:animate-none";
const ServiceList: FC = () => (
  <ul data-services aria-label="Služby" className={`relative z-1 border-transparent [--brush-paint:var(--color-paper)] ${RULE} ${HERO_SERVICES}`}>
    {SERVICE_LINKS.map(({ slug, label, drawing }, index) => (
      <li key={slug} className="text-ink">
        <SiteLink href={serviceHref(slug)} className={HERO_SERVICE}>
          <svg
            viewBox="0 0 48 48"
            fill="none"
            stroke="currentColor"
            strokeWidth={3.4}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className={`${HERO_SERVICE_ICON} ${ICON}`}
          >
            <path pathLength={1} d={drawing} style={{ animationDelay: `calc(var(--scene) + ${(0.2 + index * 0.05).toFixed(2)}s)` }} className={DRAWN}/>
          </svg>
          <span
            data-label
            style={{ animationDelay: `calc(var(--scene) + ${(0.3 + index * 0.05).toFixed(2)}s)` }}
            className="inline-block animate-slide motion-reduce:animate-none"
          >
            <BrushText>{label}</BrushText>
          </span>
        </SiteLink>
      </li>
    ))}
  </ul>
);
export default ServiceList;