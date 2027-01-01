"use client";

import { useEffect, useRef, useState, type FC } from "react";
import BrushText from "@/components/buttons/BrushText";
import SwapText from "@/components/buttons/SwapText";
import Icon from "@/components/icons/Icon";
import { popIcon } from "@/lib/motion/swapText";

// A direct contact with a button that copies it
const CopyContact: FC<{ text: string; value: string; href: string }> = ({ text, value, href }) => {
  const [state, setState] = useState<"idle" | "done" | "failed">("idle");
  const button = useRef<HTMLButtonElement>(null);
  const done = state === "done";
  const wasDone = useRef(done);

  useEffect(() => {
    if (wasDone.current === done) return;
    wasDone.current = done;
    popIcon(button.current!.querySelector("svg")!);
  }, [done]);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setState("done");
    } catch {
      setState("failed");
    }
    setTimeout(setState, 1500, "idle");
  };
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
      <a href={href} className="py-1.5 text-[clamp(22px,2.3vw,32px)] font-bold wrap-anywhere"><BrushText>{text}</BrushText></a>
      <button ref={button} type="button" onClick={copy} className="inline-flex min-h-11 cursor-pointer items-center gap-2 text-[16px] font-semibold text-on-dark-soft hover:text-paper">
        <Icon name={done ? "check" : "copy"} className="size-4.75"/>
        <span aria-live="polite"><SwapText>{done ? "Zkopírováno" : state === "failed" ? "Kopírování nejde, označte text" : "Kopírovat"}</SwapText></span>
      </button>
    </div>
  );
};
export default CopyContact;