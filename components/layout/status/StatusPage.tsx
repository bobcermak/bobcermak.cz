import type { CSSProperties, FC, ReactNode } from "react";
import PageReady from "@/components/layout/PageReady";
import PaintFlood from "./PaintFlood";

type StatusPageProps = {
  title: string;
  lead: string;
  drawing: ReactNode;
  children: ReactNode;
};
const StatusPage: FC<StatusPageProps> = ({ title, lead, drawing, children }) => (
  <section
    data-surface="lime"
    aria-label={title}
    className="relative isolate grid min-h-svh content-center justify-items-start gap-6 overflow-hidden bg-lime px-side pt-22 pb-15 max-mid:pt-20.5 font-text text-[18px]/[1.5] font-normal tracking-normal text-ink"
  >
    <PaintFlood/>
    {drawing}
    <h1 aria-label={title} className="font-heading text-[length:clamp(34px,5vw,84px)]/[1.02] font-semibold tracking-heading text-ink">
      {title.split(" ").map((word, wordIndex, words) => (
        <span key={wordIndex} aria-hidden="true" className="inline-block whitespace-nowrap not-first:ml-[0.205em]">
          {[...word].map((letter, index) => {
            const order = words.slice(0, wordIndex).join("").length + index;
            const style = { animationDelay: `${0.7 + order * 0.05}s`, "--tilt": `${((order * 53) % 180) - 90}deg` } as CSSProperties;
            return (
              <span key={index} style={style} className="inline-block animate-fall motion-reduce:animate-none">
                {letter}
              </span>
            );
          })}
        </span>
      ))}
    </h1>
    <p className="max-w-[30em] animate-rise [animation-delay:1.1s] motion-reduce:animate-none text-lead/[1.42] font-medium text-ink">{lead}</p>
    <div className="flex animate-rise flex-wrap gap-2 [animation-delay:1.22s] motion-reduce:animate-none">{children}</div>
    <PageReady/>
  </section>
);
export default StatusPage;