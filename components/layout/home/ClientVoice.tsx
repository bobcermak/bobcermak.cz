"use client";

import { useEffect, useRef, useState, type FC } from "react";
import { traceOnView } from "@/lib/motion/popup";
import { showToast } from "@/lib/toast";
import type { Review } from "@/types/reviews";
import { MISSING } from "@/types/contact";
import PlayButton from "./PlayButton";

const CARD = "relative m-0 mt-[clamp(40px,5vw,80px)] grid items-center gap-[clamp(24px,4vw,64px)] rounded-card bg-fog p-[clamp(20px,2.4vw,34px)]";
const WITH_VIDEO = "grid-cols-[minmax(0,330px)_minmax(0,1fr)] max-mid:grid-cols-1";
const SCREEN = "relative grid aspect-[4/5] place-items-center overflow-hidden rounded-[28px_28px_28px_0] bg-ink text-paper max-mid:aspect-[16/11]";
const RADIUS = 44;
const ClientVoice: FC<{ review: Review }> = ({ review: { quote, name, company, video, sample } }) => {
  const ref = useRef<HTMLElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (ref.current) return traceOnView(ref.current, RADIUS, 1600);
  }, []);
  return (
    <figure ref={ref} data-sample={sample || undefined} className={`${CARD} ${video || sample ? WITH_VIDEO : ""}`}>
      {(video || sample) && (
        <div data-surface="dark" className={SCREEN}>
          {!playing && <PlayButton label={`Přehrát video: ${name}`} onClick={() => (video ? setPlaying(true) : showToast("Video klienta tu ještě není."))}/>}
          {video && playing && <video src={video} controls autoPlay playsInline className="absolute inset-0 size-full object-contain"/>}
          {!playing && <span className="absolute bottom-4 left-5 text-[16px]/[1.5] font-semibold">Video klienta{!video && ` ${MISSING}`}</span>}
        </div>
      )}
      <div>
        <blockquote className="m-0 font-heading text-[clamp(24px,2.9vw,46px)]/[1.18] font-semibold tracking-heading">„{quote}“</blockquote>
        <figcaption className="mt-6.5 text-[18px]/[1.5]">
          <b className="block">{name}</b>
          {company}
        </figcaption>
      </div>
      <svg data-trace aria-hidden="true" className="pointer-events-none absolute inset-0 size-full max-w-none overflow-visible">
        <path pathLength={1} fill="none" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1 2" strokeDashoffset={1} className="stroke-lime"/>
      </svg>
    </figure>
  );
};
export default ClientVoice;