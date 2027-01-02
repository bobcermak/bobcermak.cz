"use client";

import { memo, useEffect, useRef, useState, type FC, type RefObject } from "react";
import MarkedText from "@/components/buttons/MarkedText";
import SwapText from "@/components/buttons/SwapText";
import ErrorBubble from "@/components/forms/ErrorBubble";
import Starters from "@/components/forms/Starters";
import { useStarter } from "@/components/forms/useStarter";
import { readDraft, saveDraft } from "@/lib/draft";
import { drawFieldOutline } from "@/lib/motion/fieldOutline";
import { motionAllowed } from "@/lib/motion/setup";
import { MESSAGE_MAX, QUESTION_EXAMPLES, QUESTION_STARTERS } from "@/types/contact";
import DrawnCheck from "./DrawnCheck";
import { FIELD, LABEL } from "./styles";

const SAVE_MS = 500;
type Note = { kind: "saved" | "old" | "removed"; removed?: string; round: number };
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
  const { write, stop: stopTyping } = useStarter({ fieldRef, starters: QUESTION_STARTERS, read: () => latest.current, onChange: change });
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
      clearTimeout(saving.current);
    };
  }, [onChange]);
  useEffect(() => {
    if (!sentCount) return;
    stopTyping();
    clearTimeout(saving.current);
    saving.current = undefined;
    latest.current = "";
    saveDraft("");
  }, [sentCount, stopTyping]);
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
              <DrawnCheck key={note.kind} className="max-[420px]:hidden"/>
              <SwapText>{NOTES[note.kind]}</SwapText>
              <button type="button" onClick={act} className="relative cursor-pointer text-paper after:absolute after:-inset-x-2 after:-inset-y-2.75">
                <MarkedText>{note.kind === "removed" ? "Zpět" : "Smazat"}</MarkedText>
              </button>
            </>
          )}
        </span>
      </div>
      <Starters starters={QUESTION_STARTERS} surface="dark" onPick={(text) => !readOnly && write(text)}/>
    </div>
  );
};
export default memo(MessageField);