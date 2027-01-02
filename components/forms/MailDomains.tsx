"use client";

import { useLayoutEffect, useRef, type FC } from "react";
import { leaveLater } from "@/lib/motion/leave";
import { motionAllowed } from "@/lib/motion/setup";
import Starters, { type Surface } from "./Starters";

type MailDomainsProps = { domains: string[]; surface: Surface; onPick: (domain: string) => void };
const MailDomains: FC<MailDomainsProps> = ({ domains, surface, onPick }) => {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const box = ref.current;
    if (!box || !motionAllowed()) return;
    box.animate([{ height: "0px" }, { height: `${box.offsetHeight}px` }], { duration: 220, easing: "ease-out" });
    box.querySelectorAll("button").forEach((chip, index) =>
      chip.animate(
        [
          { transform: "translateY(-16px) scale(.6) rotate(-6deg)", opacity: 0 },
          { transform: "translateY(2px) scale(1.05) rotate(1.4deg)", opacity: 1, offset: 0.6 },
          { transform: "none" },
        ],
        { duration: 380, delay: index * 50, easing: "ease-out", fill: "backwards" }
      )
    );
    return () =>
      leaveLater(box, () =>
        box.animate([{ height: `${box.offsetHeight}px`, opacity: 1 }, { height: "0px", opacity: 0 }], { duration: 200, easing: "ease-in-out", fill: "both" })
      );
  }, []);
  return (
    <div ref={ref} role="group" aria-label="Doplnit konec e-mailu" onMouseDown={(event) => event.preventDefault()} className="flow-root">
      <div className="pt-3 pb-1">
        <Starters starters={domains.map((domain) => ({ label: domain, text: domain }))} surface={surface} onPick={onPick}/>
      </div>
    </div>
  );
};
export default MailDomains;