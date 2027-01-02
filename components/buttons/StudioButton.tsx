"use client";

import { useRef, type FC, type MouseEvent, type ReactNode } from "react";
import { useGSAP } from "@gsap/react";
import Icon from "@/components/icons/Icon";
import type { IconName } from "@/components/icons/paths";
import { attachMagnet } from "@/lib/motion/magnet";
import SiteLink from "./SiteLink";
import SwapText from "./SwapText";

const ROOT = "relative inline-flex min-h-14.5 gap-1 font-text text-[17px]/[1.1] font-bold tracking-normal whitespace-nowrap select-none";
const ROOT_LIVE = "group/button cursor-pointer hover:text-(--hover-text) active:text-(--hover-text)";
const VARIANTS = {
  ink: "text-paper [--fill:var(--color-ink)] [--hover-fill:var(--color-lime)] [--hover-text:var(--color-ink)] over-lime:[--hover-fill:var(--color-paper)]",
  lime: "text-ink [--fill:var(--color-lime)] [--hover-fill:var(--color-ink)] [--hover-text:var(--color-lime)] over-dark:[--hover-fill:var(--color-paper)] over-dark:[--hover-text:var(--color-ink)]",
  line: "[--fill:transparent] [--hover-fill:var(--color-ink)] [--hover-text:var(--color-lime)] over-dark:[--hover-fill:var(--color-paper)] over-dark:[--hover-text:var(--color-ink)]",
};
const BLOCK = [
  "flex items-center justify-center rounded-button",
  "bg-(--fill) bg-[linear-gradient(var(--hover-fill),var(--hover-fill))] bg-size-[100%_0] bg-bottom-left bg-no-repeat",
  "[transition:background-size_0.32s_var(--ease-studio),border-radius_0.4s_var(--ease-studio),color_0.2s] motion-reduce:transition-none",
  "group-hover/button:rounded-button-hover group-hover/button:bg-size-[100%_100%]",
  "group-active/button:rounded-[20px] group-active/button:bg-size-[100%_100%]",
].join(" ");
const ICON = "size-5.75 transition-[translate] duration-380 ease-studio motion-reduce:transition-none";

type SharedProps = {
  variant?: "ink" | "lime" | "line";
  icon?: IconName;
  pull?: number;
  onClick?: (event: MouseEvent<HTMLElement>) => void;
  children: ReactNode;
};
type LinkProps = SharedProps & { href: string; type?: never; busy?: never; done?: never; disabled?: never };
type NativeProps = SharedProps & { href?: never; type: "button" | "submit"; busy?: boolean; done?: boolean; disabled?: boolean; opens?: boolean };
const StudioButton: FC<LinkProps | NativeProps> = (props) => {
  const { variant = "ink", icon = variant === "line" ? undefined : "arrow", pull, onClick, children, busy, done, disabled } = props;
  const shownIcon = done ? "check" : icon;
  const rootRef = useRef<HTMLElement>(null);
  const iconRef = useRef<HTMLSpanElement>(null);

  useGSAP(() => {
    if (rootRef.current) return attachMagnet(rootRef.current, iconRef.current, pull);
  }, [pull]);
  const blocked = busy || disabled;
  const className = `${ROOT} ${VARIANTS[variant]} ${blocked ? "cursor-default" : ROOT_LIVE}`;
  const content = (
    <>
      <span className={`${BLOCK} px-6.5 ${variant === "line" ? "inset-ring-2 inset-ring-(--hover-fill)" : ""}`}>{typeof children === "string" ? <SwapText>{children}</SwapText> : children}</span>
      {(shownIcon || busy) && (
        <span ref={iconRef} className={`${BLOCK} relative w-14.5 flex-none overflow-hidden`}>
          {busy && <span className="size-5 animate-spin rounded-full border-3 border-current border-r-transparent [animation-duration:0.8s] motion-reduce:[animation-duration:3s]"/>}
          {!busy && shownIcon && (
            <>
              <Icon name={shownIcon} className={`${ICON} group-hover/button:translate-x-11 group-hover/button:-translate-y-11`}/>
              <Icon name={shownIcon} className={`${ICON} absolute -translate-x-11 translate-y-11 group-hover/button:translate-none`}/>
            </>
          )}
        </span>
      )}
    </>
  );
  if (props.href !== undefined) {
    return (
      <SiteLink ref={(node) => void (rootRef.current = node)} href={props.href} onClick={onClick} data-cursor-hold className={className}>
        {content}
      </SiteLink>
    );
  }
  return (
    <button
      ref={(node) => void (rootRef.current = node)}
      type={props.type}
      data-cursor-hold
      aria-busy={busy || undefined}
      aria-disabled={blocked || undefined}
      aria-haspopup={props.opens ? "dialog" : undefined}
      onClick={blocked ? (event) => event.preventDefault() : onClick}
      className={className}
    >
      {content}
    </button>
  );
};
export default StudioButton;