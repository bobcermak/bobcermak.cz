"use client";

import type { FC } from "react";
import { useTextSwap } from "./useTextSwap";

// Text that is changed with an animation, never at once
const SwapText: FC<{ children: string }> = ({ children }) => (
  <span ref={useTextSwap(children)} className="relative inline-block whitespace-nowrap"><span className="inline-block">{children}</span></span>
);
export default SwapText;