import { useCallback, useEffect, useRef, type RefObject } from "react";
import { motionAllowed } from "@/lib/motion/setup";

const LETTER_MS = 22;
export type Starter = { label: string; text: string };
type StarterOptions = {
  fieldRef: RefObject<HTMLInputElement | HTMLTextAreaElement | null>;
  starters: Starter[];
  read: () => string;
  onChange: (next: string) => void;
};
// Types a prepared beginning into the field, the visitor's own text stays and the beginning goes after it
export const useStarter = ({ fieldRef, starters, read, onChange }: StarterOptions) => {
  const typing = useRef<ReturnType<typeof setTimeout>>(undefined);
  const stop = useCallback(() => clearTimeout(typing.current), []);

  useEffect(() => stop, [stop]);
  const write = (starter: string) => {
    const current = read();
    const own = current.trim();
    stop();
    fieldRef.current?.focus({ preventScroll: true });
    const fresh = !own || starters.some(({ text }) => text.startsWith(current) || text.trim() === own);
    if (!fresh) return onChange(`${own} ${starter}`);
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