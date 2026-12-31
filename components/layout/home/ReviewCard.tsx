"use client";

import { useState, type FC } from "react";
import Image from "next/image";
import type { Review } from "@/types/reviews";
import PlayButton from "./PlayButton";
import SampleTag from "./SampleTag";

const CARD = [
  "grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-[clamp(18px,3vw,44px)] py-8.5 pl-[clamp(0px,18vw,280px)]",
  "max-mid:grid-cols-1 max-mid:pl-0",
].join(" ");
const FACE = "grid size-28 place-items-center bg-fog text-center text-[15px] text-ink max-mid:size-21";
const ReviewCard: FC<{ review: Review }> = ({ review: { quote, name, company, photo, video, sample } }) => {
  const [playing, setPlaying] = useState(false);
  return (
    <figure data-with-sample={sample || undefined} className={CARD}>
      {photo ? (
        <Image src={photo} alt={name} width={112} height={112} className="size-28 object-cover max-mid:size-21"/>
      ) : (
        sample && <span aria-hidden="true" className={FACE}>Fotka<br/>klienta</span>
      )}
      <div className="col-start-2 max-mid:col-start-1">
        <blockquote className="m-0 text-[clamp(22px,2.2vw,30px)]/[1.3] font-medium text-ink">„{quote}“</blockquote>
        <figcaption className="mt-2 text-[16px]/[1.5] text-mute">
          {[name, company].filter(Boolean).join(", ")}
          {sample && <SampleTag className="ml-3"/>}
        </figcaption>
      </div>
      {video && !playing && <PlayButton label={`Přehrát video: ${name}`} onClick={() => setPlaying(true)}/>}
      {video && playing && <video src={video} controls autoPlay playsInline className="w-[min(100%,320px)] rounded-window"/>}
    </figure>
  );
};
export default ReviewCard;