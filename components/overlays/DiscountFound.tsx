"use client";

import type { FC } from "react";
import StudioButton from "@/components/buttons/StudioButton";
import { PRICE_HREF } from "@/types/navigation";
import { DISCOUNT_PERCENT } from "@/types/pricing";
import Dialog from "./Dialog";

const DiscountFound: FC<{ onClose: () => void }> = ({ onClose }) => (
  <Dialog kind="swing" labelledBy="discount-title" onClose={onClose}>
    {(dismiss) => (
      <>
        <h2 id="discount-title" className="pr-12 font-heading text-[length:clamp(28px,4vw,50px)]/[1.08] font-semibold tracking-heading">
          Našli jste <span className="bg-lime px-[0.08em] whitespace-nowrap">slevu {DISCOUNT_PERCENT} %</span>
        </h2>
        <p className="mt-4.5 mb-6 text-[19px]/[1.42] text-ink">
          Započítá se sama v kalkulačce. Platí 30 dní, jednou na zákazníka a jen z jednorázové ceny. S oborovým balíčkem se nesčítá.
        </p>
        <StudioButton href={PRICE_HREF} icon="calculator" onClick={dismiss}>
          Použít v kalkulačce
        </StudioButton>
      </>
    )}
  </Dialog>
);
export default DiscountFound;