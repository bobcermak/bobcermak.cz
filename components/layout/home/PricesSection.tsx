import type { FC } from "react";
import BrushText from "@/components/buttons/BrushText";
import SiteLink from "@/components/buttons/SiteLink";
import StudioButton from "@/components/buttons/StudioButton";
import { calculatorHref, needFrom, optionText, yearlyText } from "@/lib/needs";
import { NEEDS, type Need } from "@/types/needs";
import { projectBySlug, PROJECTS_HREF, VOUCHER_POST } from "@/types/projects";
import FoldGroup from "./FoldGroup";
import PaintedPicture from "./PaintedPicture";
import { previewOf, previewProps, type Preview } from "./previewProps";

const FOLD = "group/need border-t-3 border-ink last:border-b-3 unscripted:[&::details-content]:[content-visibility:visible]";
const HEAD = [
  "grid min-h-16 cursor-pointer list-none grid-cols-[minmax(0,1fr)_auto_34px] items-center gap-6.5 py-5 [&::-webkit-details-marker]:hidden",
  "max-mid:grid-cols-[minmax(0,1fr)_28px] max-mid:gap-x-3.5 max-mid:gap-y-1",
].join(" ");
const PLUS = "size-6.5 transition-[rotate] duration-300 ease-studio unfolded:rotate-45 motion-reduce:transition-none max-mid:col-start-2 max-mid:row-span-2 max-mid:row-start-1";
const OPTION = [
  "grid grid-cols-[minmax(150px,0.6fr)_minmax(0,1.5fr)_auto] items-baseline gap-5.5 bg-paper px-5 py-3.5 text-[18px]/[1.5]",
  "first:rounded-t-[20px] last:rounded-br-[20px] max-mid:grid-cols-1 max-mid:gap-0.75 max-mid:px-4",
].join(" ");
const previewFor = ({ example }: Need): Preview => {
  const preview = previewOf(projectBySlug(example.project));
  return example.voucher ? { ...preview, picture: VOUCHER_POST, fit: "poster" } : preview;
};
const PricesSection: FC = () => (
  <section id="ceny" data-surface="light" className="relative bg-fog px-side py-[clamp(80px,9vw,140px)] font-text tracking-normal text-ink">
    <h2 className="font-heading text-h2/none font-semibold tracking-heading">Kolik to stojí</h2>
    <p className="mt-5 text-[21px]/[1.5] text-ink">Vyberte, co potřebujete. Cenu vidíte hned a nic dalšího se k ní nepřidá.</p>
    <FoldGroup open={400} close={400} className="mt-11">
      {NEEDS.map((need, index) => (
        <details key={need.id} data-fold open={index === 0} className={FOLD}>
          <summary data-row {...previewProps(previewFor(need))} className={HEAD}>
            <h3 data-preview-name className="justify-self-start font-heading text-[clamp(21.1px,2.816vw,44px)]/none font-semibold tracking-heading">
              <BrushText>{need.name}</BrushText>
            </h3>
            <span className="text-[21px]/[1.25] font-bold whitespace-nowrap max-mid:row-start-2 max-mid:text-[18px]/[1.25]">{needFrom(need)}</span>
            <svg viewBox="0 0 26 26" fill="none" stroke="currentColor" strokeWidth={3.4} strokeLinecap="round" aria-hidden="true" className={PLUS}>
              <path d="M13 3V23M3 13H23"/>
            </svg>
          </summary>
          <div data-fold-body>
            <p className="text-[20px]/[1.5] text-ink">{need.text}</p>
            <dl className="mt-4.5 mb-2.5 grid gap-0.5">
              {need.options.map((option) => (
                <div key={option.name} className={OPTION}>
                  <dt className="text-[20px]/[1.5] font-extrabold">{option.name}</dt>
                  <dd className="m-0">{option.text}</dd>
                  <dd className="m-0 text-[20px]/[1.25] font-bold whitespace-nowrap">{optionText(option)}</dd>
                </div>
              ))}
            </dl>
            <div className="flex flex-wrap items-center gap-x-7.5 gap-y-4 pt-3 pb-8.5 text-[18px]/[1.5]">
              <StudioButton href={calculatorHref(need)} icon="calculator">{need.action ?? "Spočítat přesně"}</StudioButton>
              <span>{yearlyText(need)}</span>
              <SiteLink href={PROJECTS_HREF} className="py-2 font-bold"><BrushText>Příklad: {projectBySlug(need.example.project).name}</BrushText></SiteLink>
            </div>
            <PaintedPicture preview={previewFor(need)} className="mt-2 -mr-[calc(var(--spacing-side)*0.45)] mb-6 -ml-[calc(var(--spacing-side)*0.45)]"/>
          </div>
        </details>
      ))}
    </FoldGroup>
  </section>
);
export default PricesSection;