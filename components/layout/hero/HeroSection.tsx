import { Fragment, type FC } from "react";
import StudioButton from "@/components/buttons/StudioButton";
import Headline, { type HeadlinePart } from "@/components/layout/scene/Headline";
import { discountOffered } from "@/lib/discount";
import { isShown } from "@/lib/sample";
import { CASE_STUDY } from "@/types/caseStudy";
import { CONTACT_SECTION_ID } from "@/types/contact";
import { PRICE_HREF, PRICE_LABEL } from "@/types/navigation";
import HeroDrawing from "./HeroDrawing";
import HeroPaint from "./HeroPaint";
import HeroScene from "./HeroScene";
import HeroSticker from "./HeroSticker";
import ServiceList from "./ServiceList";
import { HERO_ACTIONS, HERO_CALL, HERO_CALL_SHORT, HERO_DRAWING, HERO_FOOT, HERO_LEAD, HERO_LEAD_TEXT, HERO_TITLE } from "./heroLayout";

const TITLE: HeadlinePart[][] = [
  [{ text: "Postavím,", paintWidth: 5.95 }],
  [{ text: "co vaší" }, { text: "firmě", paintWidth: 3.18 }],
  [{ text: "online chybí." }],
];
const BUTTONS = "max-mid:[&>span:first-child]:flex-1 max-mid:[&>span:first-child>a]:flex-1 max-mid:[&>span:first-child>a>span:first-child]:flex-1 max-mid:[&>span>a>span:first-child]:px-[clamp(8px,25vw-82px,20px)]";
const BUTTON = "flex animate-pop motion-reduce:animate-none";
const HeroSection: FC = () => {
  const discount = discountOffered();
  const { growth, review, sample } = CASE_STUDY;
  const result = isShown(CASE_STUDY) ? { growth, company: review.company, sample } : undefined;
  return (
    <HeroScene
      discount={discount}
      result={result}
      opening={
        <>
          <HeroPaint/>
          <Headline lines={TITLE} data-title data-parallax className={`isolate text-ink ${HERO_TITLE}`}/>
          <div data-drawing data-parallax className={HERO_DRAWING}>
            <HeroDrawing/>
          </div>
          {discount && <HeroSticker/>}
        </>
      }
    >
      <div data-foot className={HERO_FOOT}>
        <p data-lead className={`text-ink ${HERO_LEAD_TEXT}`}>
          {HERO_LEAD.split(" ").map((word, index) => (
            <Fragment key={index}>
              {index > 0 && " "}
              <span className="inline-block [clip-path:inset(-0.1em_-0.2em_-0.2em)]">
                <span style={{ animationDelay: `calc(var(--scene) * 0.4 + ${(index * 0.03).toFixed(2)}s)` }} className="inline-block animate-lift motion-reduce:animate-none">{word}</span>
              </span>
            </Fragment>
          ))}
        </p>
        <div data-actions className={`${HERO_ACTIONS} ${BUTTONS}`}>
          <span className={`${BUTTON} [animation-delay:calc(var(--scene)*0.5)]`}>
            <StudioButton href={PRICE_HREF} icon="calculator">{PRICE_LABEL}</StudioButton>
          </span>
          <span className={`${BUTTON} [animation-delay:calc(var(--scene)*0.5+0.12s)]`}>
            <StudioButton href={`/#${CONTACT_SECTION_ID}`} variant="line">
              <span className="max-mid:hidden">{HERO_CALL}</span>
              <span className="mid:hidden">{HERO_CALL_SHORT}</span>
            </StudioButton>
          </span>
        </div>
      </div>
      <ServiceList/>
    </HeroScene>
  );
};
export default HeroSection;