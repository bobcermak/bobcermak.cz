"use client";

import { useEffect, useEffectEvent, useRef, type FC, type MouseEvent, type ReactNode } from "react";
import { twMerge } from "tailwind-merge";
import { lockScroll, unlockScroll } from "@/lib/lenis";
import { ownUrl } from "@/lib/motion/pageLinks";
import { closeWindow, openWindow, type Opening } from "@/lib/motion/popup";

const BOX = [
  "fixed inset-0 z-95 m-auto h-max w-[min(620px,calc(100vw-28px))] max-w-none overflow-visible border-0",
  "rounded-window bg-paper p-[clamp(28px,5vw,54px)] font-text text-[17px]/[1.42] tracking-normal text-ink backdrop:bg-ink/62",
].join(" ");
const CLOSE = [
  "absolute top-4 right-4 grid size-12 cursor-pointer place-items-center rounded-[16px_16px_16px_0] bg-ink text-paper",
  "[transition:border-radius_0.4s_var(--ease-studio),background-color_0.2s,color_0.2s] motion-reduce:transition-none",
  "hover:rounded-[16px_16px_0_16px] hover:bg-lime hover:text-ink active:bg-lime active:text-ink",
].join(" ");

type DialogProps = {
  kind: Opening;
  labelledBy: string;
  className?: string;
  onClose: () => void;
  children: (dismiss: (event: { currentTarget: Element }) => void) => ReactNode;
};
const Dialog: FC<DialogProps> = ({ kind, labelledBy, className, onClose, children }) => {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const from = document.activeElement as HTMLElement | null;
    dialog.showModal();
    lockScroll();
    const stop = openWindow(dialog, kind);
    return () => {
      stop();
      dialog.close();
      unlockScroll();
      if (from?.isConnected) from.focus({ preventScroll: true });
    };
  }, [kind]);
  const dismiss = ({ currentTarget }: { currentTarget: Element }) => {
    const dialog = currentTarget.closest("dialog");
    if (!dialog || dialog.hasAttribute("data-dismissed")) return;
    dialog.setAttribute("data-dismissed", "");
    closeWindow(dialog, kind === "roll" || kind === "swing" ? kind : undefined);
    onClose();
  };
  const leave = useEffectEvent(() => {
    if (ref.current) dismiss({ currentTarget: ref.current });
  });
  useEffect(() => {
    const back = () => leave();
    window.addEventListener("popstate", back);
    return () => window.removeEventListener("popstate", back);
  }, []);
  const handleClick = (event: MouseEvent<HTMLDialogElement>) => {
    if (ownUrl(event.nativeEvent)) return dismiss(event);
    if (event.target !== event.currentTarget) return;
    const box = event.currentTarget.getBoundingClientRect();
    const inside = event.clientX >= box.left && event.clientX <= box.right && event.clientY >= box.top && event.clientY <= box.bottom;
    if (!inside) dismiss(event);
  };
  return (
    <dialog
      ref={ref}
      aria-labelledby={labelledBy}
      onClick={handleClick}
      onCancel={(event) => {
        event.preventDefault();
        dismiss(event);
      }}
      onClose={(event) => {
        if (!event.currentTarget.open) onClose();
      }}
      className={twMerge(BOX, className)}
    >
      <button type="button" aria-label="Zavřít" data-closes onClick={dismiss} className={CLOSE}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" aria-hidden="true" className="size-5">
          <path d="M5 5L19 19M19 5L5 19"/>
        </svg>
      </button>
      <div data-content className="[@media(max-height:600px)]:max-h-[calc(92vh-2*clamp(28px,5vw,54px))] [@media(max-height:600px)]:overflow-y-auto">{children(dismiss)}</div>
      <svg data-trace aria-hidden="true" className="pointer-events-none absolute inset-0 size-full max-w-none overflow-visible">
        <path pathLength={1} fill="none" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" className="stroke-lime [stroke-dasharray:1_2] [stroke-dashoffset:1]"/>
      </svg>
    </dialog>
  );
};
export default Dialog;