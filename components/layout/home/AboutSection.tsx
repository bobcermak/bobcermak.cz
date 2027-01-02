"use client";

import { useRef, type FC } from "react";
import Image from "next/image";
import { useGSAP } from "@gsap/react";
import { ABOUT_ZIGZAG, layPhoneLine, layWideLine, movePhoto, playAbout } from "@/lib/motion/aboutScene";
import { ABOUT_PHOTO, ABOUT_SECTION_ID, ABOUT_SIGNATURE } from "@/types/about";
import { ABOUT_TEXTS } from "@/types/homepage";

const PLACE = [
  "relative isolate grid min-h-[min(62vw,1040px)] grid-cols-[auto_minmax(0,1fr)] content-center items-center gap-[clamp(24px,5vw,90px)] overflow-clip",
  "px-side pt-[clamp(60px,7vw,120px)] pb-[clamp(140px,13vw,250px)] font-text tracking-normal text-ink max-mid:grid-cols-1 max-mid:pt-17.5 max-mid:pb-15",
].join(" ");
const PHOTO = "relative isolate m-0 ml-[clamp(0px,13vw,200px)] w-[clamp(240px,27vw,410px)] max-mid:ml-21.5 max-mid:w-[min(272px,calc(100%-96px))]";
const UNDER = "absolute top-[-10.05%] left-[-14%] -z-1 h-[120.1%] w-[128%] max-w-none overflow-visible max-mid:left-[-8%] max-mid:w-[116%]";
const WORD = "fill-lime font-heading font-bold tracking-[-0.04em]";
const TITLE = "Jsem Bob";
const AboutSection: FC = () => {
  const ref = useRef<HTMLElement>(null);

  useGSAP(() => {
    if (!ref.current) return;
    const stopLine = layPhoneLine(ref.current);
    const stopWideLine = layWideLine(ref.current);
    const stopScene = playAbout(ref.current);
    const stopPhoto = movePhoto(ref.current);
    return () => {
      stopLine();
      stopWideLine();
      stopPhoto();
      stopScene();
    };
  }, []);
  return (
    <section ref={ref} id={ABOUT_SECTION_ID} className={PLACE}>
      <svg data-word="wide" viewBox="0 0 1440 860" preserveAspectRatio="xMinYMin slice" fill="none" aria-hidden="true" className="absolute inset-0 -z-1 size-full max-w-none max-mid:hidden">
        <mask id="about-word-wide" maskUnits="userSpaceOnUse" x="0" y="0" width="1440" height="860">
          <path pathLength={1} d="M112 10V470" stroke="#fff" strokeWidth={150}/>
        </mask>
        <g data-word-text transform="translate(-60 0)">
          <g mask="url(#about-word-wide)"><text transform="translate(78 40) rotate(90)" className={`text-[86px] ${WORD}`}>Liberec</text></g>
        </g>
        <path pathLength={1} d="M49 470C47 776 75 802 270 810C544 824 768 830 893 860L984 934" strokeWidth={76} className="stroke-lime"/>
      </svg>
      <svg data-word="phone" viewBox="0 0 390 900" fill="none" aria-hidden="true" className="absolute inset-0 -z-1 size-full max-w-none mid:hidden">
        <mask id="about-word-phone" maskUnits="userSpaceOnUse" x="0" y="0" width="390" height="900">
          <path pathLength={1} d="M52 40V310" stroke="#fff" strokeWidth={80}/>
        </mask>
        <g data-word-text>
          <g mask="url(#about-word-phone)"><text transform="translate(34 62) rotate(90)" className={`text-[47px] ${WORD}`}>Liberec</text></g>
        </g>
        <path pathLength={1} className="stroke-lime"/>
      </svg>
      <figure data-photo className={PHOTO}>
        <svg data-photo-paint viewBox="0 0 610 740" preserveAspectRatio="none" fill="none" aria-hidden="true" className={UNDER}>
          <path pathLength={1} d={ABOUT_ZIGZAG} strokeWidth={112} strokeLinecap="round" strokeLinejoin="round" className="stroke-lime"/>
        </svg>
        <Image src={ABOUT_PHOTO} alt="Bob Čermák s plyšovým avokádem" width={1536} height={2048} sizes="(max-width: 900px) 272px, 410px" className="block h-auto w-full rounded-card"/>
      </figure>
      <div className="relative ml-[clamp(30px,5vw,90px)] max-mid:mt-31.5 max-mid:ml-0">
        <h2 aria-label={TITLE} className="font-heading text-h2/none font-semibold tracking-heading">
          <span aria-hidden="true">
            {[...TITLE].map((letter, index) => (letter === " " ? " " : <span key={index} data-letter className="inline-block">{letter}</span>))}
          </span>
        </h2>
        {ABOUT_TEXTS.map((text) => (
          <p key={text} data-about-text className="mt-5.5 max-w-[27em] text-[clamp(20px,1.9vw,26px)]/[1.42] font-medium text-ink">{text}</p>
        ))}
        <Image data-signature src={ABOUT_SIGNATURE} alt="Podpis Bob Čermák" width={500} height={315} loading="eager" unoptimized className="mt-8.5 h-auto w-[min(300px,56vw)] brightness-0"/>
      </div>
    </section>
  );
};
export default AboutSection;