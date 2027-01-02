import { useCallback, useEffect, useRef, type RefObject } from "react";
import { motionAllowed } from "@/lib/motion/setup";

const LETTER_MS = 22;
export type Starter = { label: string; text: string };
type StarterOptions = {
  fieldRef: RefObject<HTMLInputElement | HTMLTextAreaElement | null>;
  onChange: (next: string) => void;
};
// Types a prepared beginning into the field in place of what was there
export const useStarter = ({ fieldRef, onChange }: StarterOptions) => {
  const typing = useRef<ReturnType<typeof setTimeout>>(undefined);
  const stop = useCallback(() => clearTimeout(typing.current), []);

  useEffect(() => stop, [stop]);
  const write = (starter: string) => {
    stop();
    fieldRef.current?.focus({ preventScroll: true });
    if (!motionAllowed()) return onChange(starter);
    let length = 0;
    const next = () => {
      onChange(starter.slice(0, ++length));
      if (length < starter.length) typing.current = setTimeout(next, LETTER_MS);
    };
    next();
  };
  return { write, stop };
};