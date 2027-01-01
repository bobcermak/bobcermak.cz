import { useLayoutEffect, useRef } from "react";
import { swapText } from "@/lib/motion/swapText";

// Put the ref on an inline block whose first child holds the text
export const useTextSwap = (text: string) => {
  const box = useRef<HTMLSpanElement>(null);
  const shown = useRef(text);

  useLayoutEffect(() => {
    if (shown.current === text || !box.current) return;
    const before = shown.current;
    shown.current = text;
    return swapText(box.current, before);
  }, [text]);
  return box;
};