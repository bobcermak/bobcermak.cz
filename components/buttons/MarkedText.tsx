"use client";

import { Fragment, useEffect, useRef, type FC } from "react";
import { jumbleLetters, MARK_DRAWN } from "@/lib/motion/jumble";
import { playOnView } from "@/lib/motion/playOnView";
import { useTextSwap } from "./useTextSwap";

const WORD = [
  "relative isolate inline-block font-bold leading-[1.3]",
  "[transition:color_0.2s,rotate_0.4s_var(--ease-brush),scale_0.4s_var(--ease-brush)] motion-reduce:transition-none",
  "marked:-rotate-3 marked:scale-110 marked:text-lime over-dark:marked:text-ink",
  "marked:[transition:color_0.12s,rotate_0.5s_var(--ease-jump),scale_0.5s_var(--ease-jump)]",
  "motion-reduce:marked:rotate-none motion-reduce:marked:scale-none motion-reduce:marked:transition-none",
].join(" ");
const BAR = [
  "pointer-events-none absolute -inset-x-[0.2em] bottom-[-0.08em] -z-1 h-[calc(100%+0.46em)] origin-[0.2em_100%] bg-ink over-dark:bg-lime",
  "[clip-path:inset(calc(100%-0.15em)_0.2em_0_0.2em_round_0em)] [transition:clip-path_0.32s_var(--ease-brush)] motion-reduce:transition-none",
  "marked:[clip-path:inset(0.3em_0em_0_0em_round_0.35em_0.35em_0.35em_0em)] marked:[transition:clip-path_0.42s_var(--ease-jump)]",
  "motion-reduce:marked:transition-none",
].join(" ");
// The bar under a text link springs up into a block and the letters in it go wild
const MarkedText: FC<{ children: string }> = ({ children }) => {
  const word = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLElement>(null);
  const letters = useTextSwap(children);

  useEffect(() => {
    const control = word.current!.closest("a, button")!;
    const jumble = () => jumbleLetters(word.current!);
    const focus = () => control.matches(":focus-visible") && jumble();
    control.addEventListener("pointerenter", jumble);
    control.addEventListener("focus", focus);
    const stopPlaying = playOnView(control, { element: bar.current!, threshold: 0, ...MARK_DRAWN });
    return () => {
      stopPlaying();
      control.removeEventListener("pointerenter", jumble);
      control.removeEventListener("focus", focus);
    };
  }, []);
  return (
    <span ref={word} data-brush className={WORD}>
      <i ref={bar} data-bar aria-hidden="true" className={BAR}/>
      <span className="sr-only">{children}</span>
      <span ref={letters} aria-hidden="true" className="relative inline-block select-none">
        <span className="inline-block">
          {children.split(" ").map((part, place) => (
            <Fragment key={place}>
              {place > 0 && " "}
              <span className="whitespace-nowrap">
                {[...part].map((letter, index) => <span key={index} data-letter className="inline-block">{letter}</span>)}
              </span>
            </Fragment>
          ))}
        </span>
      </span>
    </span>
  );
};
export default MarkedText;