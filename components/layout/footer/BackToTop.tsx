"use client";

import type { FC } from "react";
import StudioButton from "@/components/buttons/StudioButton";
import { scrollToTarget } from "@/lib/lenis";

const BackToTop: FC = () => (
  <StudioButton
    type="button"
    variant="lime"
    icon="up"
    onClick={() => {
      scrollToTarget(0);
      document.querySelector<HTMLElement>("header a")?.focus({ preventScroll: true });
    }}
  >
    Nahoru
  </StudioButton>
);
export default BackToTop;