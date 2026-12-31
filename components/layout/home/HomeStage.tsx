"use client";

import { useRef, type FC, type ReactNode } from "react";
import { useGSAP } from "@gsap/react";
import { holdFolds } from "@/lib/folds";
import { holdAnchor } from "@/lib/motion/holdAnchor";
import { lightMiddleRow } from "@/lib/motion/middleRow";
import { startPreviews } from "@/lib/motion/projectPreview";
import { PAINTING_BOX } from "@/lib/motion/scribble";

const LAYER = [
  "pointer-events-none fixed top-0 left-0 z-20 aspect-[480/350] w-[clamp(340px,33vw,500px)]",
  "max-mid:top-auto max-mid:right-2.5 max-mid:bottom-3.5 max-mid:left-auto max-mid:w-[min(48vw,230px)] max-mid:-rotate-4 max-mid:transform-none!",
].join(" ");
// Sheet that slides over the hero, it carries the picture that follows the mouse over its rows
const HomeStage: FC<{ children: ReactNode }> = ({ children }) => {
  const stageRef = useRef<HTMLDivElement>(null);
  const layerRef = useRef<HTMLDivElement>(null);
  const drawingRef = useRef<SVGSVGElement>(null);

  useGSAP(() => {
    const [stage, layer, drawing] = [stageRef.current, layerRef.current, drawingRef.current];
    if (!stage || !layer || !drawing) return;
    holdFolds();
    const previews = startPreviews(stage, layer, drawing);
    const stopRows = lightMiddleRow(stage, previews.showRow);
    const stopAnchor = holdAnchor(stage);
    return () => {
      stopAnchor();
      stopRows();
      previews.stop();
    };
  }, []);
  return (
    <div ref={stageRef} data-hero-cover className="relative isolate z-2 overflow-x-clip">
      <div aria-hidden="true" data-surface="light" className="absolute inset-0 -z-10 rounded-t-[clamp(28px,4.4vw,64px)] bg-paper"/>
      {children}
      <div ref={layerRef} data-preview-layer aria-hidden="true" className={LAYER}>
        <svg ref={drawingRef} viewBox={PAINTING_BOX} fill="none" className="size-full max-w-none overflow-visible"/>
      </div>
    </div>
  );
};
export default HomeStage;