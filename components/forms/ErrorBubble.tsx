"use client";

import { useLayoutEffect, useRef, type FC } from "react";
import { dropBubble, showBubble } from "@/lib/motion/bubble";

const BUBBLE = "mt-3 inline-flex origin-top-left items-center gap-2.75 rounded-[0_18px_18px_18px] bg-ink py-2.25 pr-4 pl-2.25 font-text text-[17px]/[1.3] font-bold tracking-normal text-paper over-dark:bg-lime over-dark:text-ink";
const MARK = "grid size-8 flex-none origin-bottom place-items-center rounded-[11px_11px_11px_0] bg-lime font-heading text-[21px]/none font-semibold text-ink over-dark:bg-ink over-dark:text-lime";
const Bubble: FC<{ text: string }> = ({ text }) => {
  const ref = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const bubble = ref.current;
    if (!bubble) return;
    showBubble(bubble);
    return () => dropBubble(bubble);
  }, []);
  return (
    <span ref={ref} className={BUBBLE}>
      <span data-bubble-mark aria-hidden="true" className={MARK}>!</span>
      <span>
        {text.split(" ").map((word, index) => (
          <span key={index}>{index > 0 && " "}<span data-word-part className="inline-block">{word}</span></span>
        ))}
      </span>
    </span>
  );
};
// It tumbles in and falls apart when the mistake is gone, a changed count is only rewritten
const ErrorBubble: FC<{ id: string; text: string }> = ({ id, text }) => (
  <div id={id} role="alert" className="mt-2 min-h-6.75 not-empty:pb-4">{text && <Bubble key={text.replace(/\d+/g, "#")} text={text}/>}</div>
);
export default ErrorBubble;