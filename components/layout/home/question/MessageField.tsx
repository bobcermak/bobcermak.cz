"use client";

import { useEffect, useRef, useState, type FC, type RefObject } from "react";
import MarkedText from "@/components/buttons/MarkedText";
import ErrorBubble from "@/components/forms/ErrorBubble";
import { readDraft, saveDraft } from "@/lib/draft";
import { drawFieldOutline } from "@/lib/motion/fieldOutline";
import { motionAllowed } from "@/lib/motion/setup";
import { MESSAGE_MAX, QUESTION_EXAMPLES, QUESTION_STARTERS } from "@/types/contact";
import { FIELD, LABEL } from "./styles";

const SAVE_MS = 500;
const CHIP = [
  "relative isolate min-h-11 cursor-pointer overflow-hidden rounded-[15px_15px_15px_0] border-2 border-[#8b9182] px-3.75 text-[16px] font-bold",
  "[transition:color_0.2s,border-color_0.2s,rotate_0.4s_var(--ease-jump)] hover:-rotate-2 motion-reduce:transition-none",
  "before:absolute before:inset-0 before:-z-1 before:bg-lime before:[clip-path:inset(0_100%_0_0)] before:[transition:clip-path_0.34s_cubic-bezier(0.5,0,0.2,1)] motion-reduce:before:transition-none",
  "hover:border-lime hover:text-ink hover:before:[clip-path:inset(0)] active:border-lime active:text-ink active:before:[clip-path:inset(0)]",
  "focus-visible:border-lime focus-visible:text-ink focus-visible:before:[clip-path:inset(0)]",
].join(" ");
type Note = { kind: "saved" | "old" | "removed"; removed?: string; round: number };
const Check: FC = () => {
  const ref = useRef<SVGPathElement>(null);

  useEffect(() => {
    if (!motionAllowed()) return;
    ref.current?.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 420, easing: "ease-in-out", fill: "backwards" });
  }, []);
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="size-5 overflow-visible max-[420px]:hidden">
      <path ref={ref} pathLength={1} d="M4 13L10 19L21 5" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1 2" className="stroke-lime"/>
    </svg>
  );
};
const NOTES = { saved: "Uloženo", old: "Z minula", removed: "Smazáno" };

type MessageFieldProps = {
  readOnly: boolean;
  value: string;
  onChange: (next: string) => void;
  error: string;
  sentCount: number;
  fieldRef: RefObject<HTMLTextAreaElement | null>;
};
// The field shows what to write and keeps the unfinished question in the browser
const MessageField: FC<MessageFieldProps> = ({ readOnly, value, onChange, error, sentCount, fieldRef }) => {
  const [stored, setNote] = useState<Note | null>(null);
  const note = stored?.round === sentCount ? stored : null;
  const typing = useRef<ReturnType<typeof setTimeout>>(undefined);
  const saving = useRef<ReturnType<typeof setTimeout>>(undefined);
  const latest = useRef(value);

  const store = (text: string) => {
    clearTimeout(saving.current);
    saving.current = undefined;
    const kept = saveDraft(text);
    setNote(kept && text.trim() ? { kind: "saved", round: sentCount } : null);
  };
  const change = (next: string) => {
    latest.current = next;
    onChange(next);
    clearTimeout(saving.current);
    if (!next.trim()) return store(next);
    saving.current = setTimeout(() => store(next), SAVE_MS);
  };
  const stopTyping = () => clearTimeout(typing.current);
  useEffect(() => {
    const restore = requestAnimationFrame(() => {
      const old = readDraft();
      if (!old) return;
      latest.current = old;
      onChange(old);
      setNote({ kind: "old", round: 0 });
    });
    const flush = () => {
      if (saving.current) saveDraft(latest.current);
    };
    addEventListener("pagehide", flush);
    return () => {
      cancelAnimationFrame(restore);
      flush();
      removeEventListener("pagehide", flush);
      clearTimeout(typing.current);
      clearTimeout(saving.current);
    };
  }, [onChange]);
  useEffect(() => {
    if (!sentCount) return;
    clearTimeout(typing.current);
    clearTimeout(saving.current);
    saving.current = undefined;
    latest.current = "";
    saveDraft("");
  }, [sentCount]);
  useEffect(() => {
    const field = fieldRef.current;
    if (!field || !motionAllowed()) return;
    let example = 0;
    let shown = 0;
    let step = 1;
    let timer: ReturnType<typeof setTimeout>;
    let visible = false;
    const watcher = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting));
    watcher.observe(field);
    const tick = () => {
      let wait = 36;
      if (visible && !field.value && !document.hidden) {
        shown += step > 0 ? 1 : -3;
        const text = QUESTION_EXAMPLES[example];
        if (shown >= text.length && step > 0) {
          step = -1;
          wait = 2600;
        } else if (shown <= 0 && step < 0) {
          shown = 0;
          step = 1;
          example = (example + 1) % QUESTION_EXAMPLES.length;
          wait = 300;
        }
        field.placeholder = `Třeba: ${QUESTION_EXAMPLES[example].slice(0, Math.max(0, shown))}`;
      } else wait = 400;
      timer = setTimeout(tick, wait);
    };
    tick();
    return () => {
      clearTimeout(timer);
      watcher.disconnect();
    };
  }, [fieldRef]);
  const write = (starter: string) => {
    if (readOnly) return;
    const field = fieldRef.current!;
    const current = latest.current.trim();
    stopTyping();
    field.focus({ preventScroll: true });
    const fresh = !current || QUESTION_STARTERS.some((item) => item.text.startsWith(latest.current) || item.text.trim() === current);
    if (!fresh) return change(`${current} ${starter}`);
    if (!motionAllowed()) return change(starter);
    let length = 0;
    const next = () => {
      change(starter.slice(0, ++length));
      if (length < starter.length) typing.current = setTimeout(next, 22);
    };
    next();
  };
  const act = () => {
    stopTyping();
    if (note?.kind === "removed") {
      change(note.removed ?? "");
      store(note.removed ?? "");
    } else {
      const removed = latest.current;
      change("");
      setNote({ kind: "removed", removed, round: sentCount });
    }
    fieldRef.current?.focus({ preventScroll: true });
  };
  return (
    <div className="relative grid gap-1.75 [&>[role=alert]:empty]:absolute">
      <label htmlFor="question-message" className={LABEL}>Na co se chcete zeptat</label>
      <div className="relative">
        <textarea
          ref={fieldRef}
          id="question-message"
          maxLength={MESSAGE_MAX}
          placeholder={`Třeba: ${QUESTION_EXAMPLES[0]}`}
          value={value}
          readOnly={readOnly}
          onChange={(event) => change(event.target.value)}
          onKeyDown={stopTyping}
          onFocus={(event) => drawFieldOutline(event.currentTarget)}
          aria-invalid={!!error || undefined}
          aria-describedby="question-message-error"
          className={`${FIELD} block max-h-105 min-h-30 resize-y field-sizing-content`}
        />
      </div>
      <ErrorBubble id="question-message-error" text={error}/>
      <div className="flex min-h-7.5 flex-wrap items-center justify-between gap-x-3.5 text-[16px]">
        <span>Začněte třeba takhle:</span>
        <span role="status" className="flex items-center gap-x-2.5 font-medium text-on-dark-soft">
          {note && (
            <>
              <Check key={note.kind}/>
              <span>{NOTES[note.kind]}</span>
              <button type="button" onClick={act} className="relative cursor-pointer text-paper after:absolute after:-inset-x-2 after:-inset-y-2.75">
                <MarkedText>{note.kind === "removed" ? "Zpět" : "Smazat"}</MarkedText>
              </button>
            </>
          )}
        </span>
      </div>
      <div className="flex flex-wrap gap-2">
        {QUESTION_STARTERS.map(({ label, text }) => (
          <button key={label} type="button" onClick={() => write(text)} className={CHIP}>{label}</button>
        ))}
      </div>
    </div>
  );
};
export default MessageField;