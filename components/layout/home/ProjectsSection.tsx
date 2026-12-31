import { Fragment, type FC } from "react";
import BrushText from "@/components/buttons/BrushText";
import SiteLink from "@/components/buttons/SiteLink";
import StudioButton from "@/components/buttons/StudioButton";
import { shown } from "@/lib/sample";
import { CLIENT_PROJECTS, OWN_PROJECTS, PROJECTS_HREF, type ShowcaseProject } from "@/types/projects";
import { REVIEWS } from "@/types/reviews";
import Highlight from "./Highlight";
import PaintedPicture from "./PaintedPicture";
import ReviewCard from "./ReviewCard";
import SceneSection from "./SceneSection";
import { previewOf, previewProps } from "./previewProps";

const ITEM = "border-t-2 border-ink text-[18px]/[1.5] text-ink last:border-b-2";
const LINK = "grid grid-cols-[minmax(0,1fr)_auto] items-center gap-6 py-[clamp(14px,1.8vw,26px)] max-mid:grid-cols-1 max-mid:gap-1.5 max-mid:pt-6.5 max-mid:pb-8.5";
const NAME = "justify-self-start font-heading text-[clamp(19.4px,2.9vw,45px)]/[1.05] font-semibold tracking-heading max-mid:text-[clamp(34px,10.4vw,64px)]/[1.08]";
const WORM = "absolute top-[clamp(40px,5vw,80px)] right-side -z-1 w-[clamp(90px,11.5vw,170px)] overflow-visible max-mid:top-6.5";
const ProjectRow: FC<{ project: ShowcaseProject; index: number }> = ({ project, index }) => {
  const preview = previewOf(project);
  return (
    <li className={ITEM}>
      <SiteLink href={PROJECTS_HREF} data-row {...previewProps(preview)} className={LINK}>
        <span data-preview-name className={NAME}><BrushText>{project.name}</BrushText></span>
        <span>{project.field}</span>
        <PaintedPicture preview={preview} className={`mt-4 -mr-[calc(var(--spacing-side)*0.45)] -ml-[calc(var(--spacing-side)*0.45)] small:col-span-full ${index % 2 ? "rotate-[1.6deg]" : "-rotate-[1.6deg]"}`}/>
      </SiteLink>
    </li>
  );
};
const ProjectsSection: FC = () => (
  <SceneSection scene="projects" id="projekty" className="relative isolate px-side py-[clamp(80px,10vw,150px)] font-text tracking-normal text-ink">
    <h2 className="mb-[0.35em] font-heading text-h2/[1.02] font-semibold tracking-heading">Vybrané <Highlight>projekty</Highlight></h2>
    <ul className="m-0 list-none p-0">
      {CLIENT_PROJECTS.map((project, index) => (
        <Fragment key={project.slug}>
          <ProjectRow project={project} index={index}/>
          {shown(REVIEWS).filter(({ after }) => after === project.slug).map((review) => (
            <li key={review.quote} className={ITEM}><ReviewCard review={review}/></li>
          ))}
        </Fragment>
      ))}
    </ul>
    <h3 className="mt-[clamp(50px,6vw,90px)] mb-5 font-heading text-[clamp(24px,2.6vw,38px)]/[1.1] font-semibold tracking-[-0.04em]">Vlastní a soutěžní</h3>
    <ul className="m-0 list-none p-0">
      {OWN_PROJECTS.map((project, index) => <ProjectRow key={project.slug} project={project} index={index}/>)}
    </ul>
    <div className="mt-11"><StudioButton href={PROJECTS_HREF}>Všechny projekty</StudioButton></div>
    <svg data-worm viewBox="-70 -62 140 124" fill="none" aria-hidden="true" className={WORM}>
      <path d="M-58 14C-44 -44 -12 -40 0 0S44 44 58 -14" pathLength={1} strokeWidth={25} strokeLinecap="round" strokeLinejoin="round" className="stroke-lime"/>
    </svg>
  </SceneSection>
);
export default ProjectsSection;