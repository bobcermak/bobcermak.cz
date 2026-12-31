import type { FC } from "react";
import BrushText from "@/components/buttons/BrushText";
import SiteLink from "@/components/buttons/SiteLink";
import { FIELDS, SERVICES_LEAD } from "@/types/homepage";
import { projectBySlug } from "@/types/projects";
import { serviceHref } from "@/types/serviceLinks";
import SceneSection from "./SceneSection";
import SketchCard from "./SketchCard";
import { previewOf, previewProps } from "./previewProps";

const ROW = "grid grid-cols-[clamp(30px,11.5vw,170px)_minmax(0,1fr)] overflow-hidden border-b-2 border-ink text-ink";
const NAME = [
  "justify-self-start pt-[0.02em] pr-[0.05em] pb-[0.06em] font-heading text-[clamp(46px,11.2vw,178px)]/[1.08] font-semibold tracking-[-0.055em]",
  "whitespace-nowrap max-mid:text-[12.4vw]",
].join(" ");
const ServicesSection: FC = () => (
  <SceneSection scene="fields" id="sluzby" aria-label="Co stavím" className="relative px-side pt-[clamp(34px,5vw,72px)] pb-[clamp(60px,7vw,110px)] font-text tracking-normal text-ink">
    <h2 className="sr-only">Co stavím</h2>
    <ul className="m-0 list-none p-0">
      {FIELDS.map(({ slug, name, preview }, index) => (
        <li key={slug} className="text-[18px]/[1.5] text-ink last:[&>a]:border-0">
          <SiteLink href={serviceHref(slug)} data-row data-preview-middle {...previewProps(previewOf(projectBySlug(preview)))} className={ROW}>
            <span aria-hidden="true" className="pt-3.5 font-semibold max-mid:pt-2 max-mid:text-[15px]">0{index + 1}</span>
            <span data-field-name data-preview-name className={NAME}>
              <BrushText>{name}</BrushText>
            </span>
          </SiteLink>
        </li>
      ))}
    </ul>
    <div className="mt-[clamp(34px,4.4vw,64px)] grid grid-cols-[minmax(0,1fr)_minmax(0,1.12fr)] items-end gap-[clamp(30px,6vw,96px)] max-mid:grid-cols-1">
      <p className="max-w-[27em] text-[clamp(20px,1.7vw,24px)]/[1.42] font-medium text-ink">{SERVICES_LEAD}</p>
      <SketchCard/>
    </div>
  </SceneSection>
);
export default ServicesSection;