import type { FC, ReactNode } from "react";
import BrushText from "./BrushText";

const CORNER = [
  "absolute size-(--hold-corner,10px) border-t-(length:--hold-line,3px) border-l-(length:--hold-line,3px) border-(--hold-color,currentColor)",
  "link-hover:animate-snap motion-reduce:link-hover:animate-none",
].join(" ");
const CORNERS = [
  "top-0 left-0 [--snap:-6px_-6px]",
  "top-0 right-0 rotate-90 [--snap:6px_-6px]",
  "right-0 bottom-0 rotate-180 [--snap:6px_6px]",
  "bottom-0 left-0 -rotate-90 [--snap:-6px_6px]",
];
const HeldText: FC<{ children: ReactNode }> = ({ children }) => (
  <span className="relative inline-block">
    <BrushText>{children}</BrushText>
    <span data-held aria-hidden="true" className="pointer-events-none absolute inset-[var(--hold-inset,-7px_-11px)]">
      {CORNERS.map((place) => (
        <i key={place} className={`${CORNER} ${place}`}/>
      ))}
    </span>
  </span>
);
export default HeldText;