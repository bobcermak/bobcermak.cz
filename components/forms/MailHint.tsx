"use client";

import { useEffect, useLayoutEffect, useRef, useState, type FC } from "react";
import { fixMail, offerDomains } from "@/lib/mailTypo";
import { leaveLater } from "@/lib/motion/leave";
import { motionAllowed } from "@/lib/motion/setup";
import MailDomains from "./MailDomains";
import type { Surface } from "./Starters";

const PAUSE_MS = 800;
const BOX = [
  "group/hint mt-4.5 flex min-h-12.5 w-full cursor-pointer items-center justify-between gap-3 rounded-[0_17px_17px_17px] border-2 border-dashed border-[#8b9182] py-2 pr-2 pl-3.75",
  "text-left font-text text-[17px]/[1.3] font-medium tracking-normal focus-visible:shadow-none! over-dark:focus-visible:outline-lime!",
].join(" ");
const FIX = [
  "flex-none rounded-[11px_11px_11px_0] bg-lime px-3 py-2 text-[16px] font-bold text-ink",
  "[transition:background-color_0.2s,color_0.2s,rotate_0.4s_var(--ease-jump)] group-hover/hint:-rotate-4 motion-reduce:transition-none",
].join(" ");

const Hint: FC<{ fixed: string; onFix: () => void }> = ({ fixed, onFix }) => {
  const ref = useRef<HTMLDivElement>(null);
  const taken = useRef(false);
  const [name, domain] = fixed.split("@");

  useLayoutEffect(() => {
    const hint = ref.current;
    if (!hint || !motionAllowed()) return;
    const height = `${hint.offsetHeight}px`;
    hint.animate([{ height: "0px" }, { height }], { duration: 260, easing: "ease-out" });
    hint.firstElementChild?.animate(
      [
        { transform: "translateY(-20px) scale(.5) rotate(-6deg)", opacity: 0 },
        { transform: "translateY(3px) scale(1.04) rotate(1.4deg)", opacity: 1, offset: 0.6 },
        { transform: "none" },
      ],
      { duration: 480, easing: "ease-out" }
    );
    hint.querySelector("[data-domain]")?.animate([{ backgroundSize: "0% 100%" }, { backgroundSize: "100% 100%" }], {
      duration: 420,
      delay: 320,
      easing: "cubic-bezier(.5,0,.2,1)",
      fill: "backwards",
    });
    return () =>
      leaveLater(hint, () => {
        const away = taken.current ? "translateY(-62px) scale(.72) rotate(-2deg)" : "scale(.9) rotate(3deg)";
        hint.firstElementChild?.animate([{ transform: "none", opacity: 1 }, { transform: away, opacity: 0 }], {
          duration: taken.current ? 320 : 180,
          easing: "cubic-bezier(.5,0,.4,1)",
          fill: "forwards",
        });
        return hint.animate([{ height }, { height: "0px" }], { duration: 280, delay: taken.current ? 160 : 80, easing: "ease-in-out", fill: "both" });
      });
  }, []);
  const fix = () => {
    taken.current = true;
    onFix();
  };
  return (
    <div ref={ref} className="flow-root">
      <button type="button" onClick={fix} className={BOX}>
        <span className="wrap-anywhere">
          Nemysleli jste{" "}
          <b>{name}@<span data-domain className="rounded-[7px_7px_7px_0] bg-linear-to-r from-lime to-lime bg-no-repeat px-1.25 py-px text-ink">{domain}</span></b>?
        </span>
        <span className={FIX}>Opravit</span>
      </button>
    </div>
  );
};
// Finishes the address after the at sign and after a short pause in typing offers to fix a slip
const MailHint: FC<{ value: string; surface?: Surface; onFix: (next: string) => void }> = ({ value, surface = "dark", onFix }) => {
  const [offered, setOffered] = useState({ value: "", fixed: "" });
  const domains = offerDomains(value);
  const fixed = !domains.length && offered.value === value ? offered.fixed : "";

  useEffect(() => {
    const timer = setTimeout(() => setOffered({ value, fixed: fixMail(value) }), PAUSE_MS);
    return () => clearTimeout(timer);
  }, [value]);
  return (
    <>
      {domains.length > 0 && <MailDomains domains={domains} surface={surface} onPick={(domain) => onFix(`${value.trim().split("@")[0]}@${domain}`)}/>}
      <div role="status">{fixed && <Hint key={fixed} fixed={fixed} onFix={() => onFix(fixed)}/>}</div>
    </>
  );
};
export default MailHint;