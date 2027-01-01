"use client";

import { useEffect, useState, type FC } from "react";
import MarkedText from "@/components/buttons/MarkedText";
import SwapText from "@/components/buttons/SwapText";

const SECONDS = 10;
const INTRO_MS = 2000;
// Counts down to the return to the page, waits while the tab is hidden and can be stopped
const ReturnCountdown: FC<{ onEnd: () => void }> = ({ onEnd }) => {
  const [left, setLeft] = useState(SECONDS);
  const [stopped, setStopped] = useState(false);

  useEffect(() => {
    if (stopped) return;
    const resume = () => setLeft(left - 1);
    const timer = setTimeout(
      () => {
        if (left === 0) onEnd();
        else if (!document.hidden) resume();
        else document.addEventListener("visibilitychange", resume, { once: true });
      },
      left === SECONDS ? INTRO_MS : left === 0 ? 0 : 1000
    );
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", resume);
    };
  }, [left, stopped, onEnd]);
  if (stopped) return null;
  return (
    <p className="flex min-h-11 flex-wrap items-center gap-x-4 text-[18px] font-semibold text-ink">
      <span>Za <span className="tabular-nums"><SwapText>{String(left)}</SwapText></span> s vás vrátím na web.</span>
      <button type="button" onClick={() => setStopped(true)} className="min-h-11 cursor-pointer"><MarkedText>Zůstat tady</MarkedText></button>
    </p>
  );
};
export default ReturnCountdown;