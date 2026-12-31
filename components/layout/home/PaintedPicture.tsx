"use client";

import { useEffect, useRef, type FC } from "react";
import Image from "next/image";
import { paintOnArrival } from "@/lib/motion/paintedPicture";
import { PAINTING_BOX } from "@/lib/motion/scribble";
import { previewProps, type Preview } from "./previewProps";

const BOX = "group/painted relative hidden aspect-[480/350] small:block";
// Picture of a project inside its row, only where there is no mouse to show it
const PaintedPicture: FC<{ preview: Preview; className?: string }> = ({ preview, className = "" }) => {
  const boxRef = useRef<HTMLSpanElement>(null);
  const drawingRef = useRef<SVGSVGElement>(null);
  const { src, width, height } = preview.picture;
  const { "data-preview": source, ...look } = previewProps(preview);

  useEffect(() => {
    if (boxRef.current && drawingRef.current) return paintOnArrival(boxRef.current, drawingRef.current, source);
  }, [source]);
  return (
    <span ref={boxRef} data-painted="" aria-hidden="true" {...look} className={`${BOX} ${className}`}>
      <Image
        src={src}
        alt=""
        width={width}
        height={height}
        sizes="(max-width: 900px) 100vw, 1px"
        style={{ backgroundColor: preview.paper }}
        className={`absolute inset-0 size-full group-data-[painted=on]/painted:hidden ${preview.fit === "whole" ? "object-contain p-[5%]" : "object-cover"}`}
      />
      <svg ref={drawingRef} viewBox={PAINTING_BOX} fill="none" className="absolute inset-0 hidden size-full max-w-none overflow-visible group-data-[painted=on]/painted:block"/>
    </span>
  );
};
export default PaintedPicture;