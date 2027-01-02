"use client";

import type { FC, ReactNode } from "react";
import StudioButton from "@/components/buttons/StudioButton";
import { openCall } from "@/lib/callRequest";

const CallButton: FC<{ children: ReactNode }> = ({ children }) => (
  <StudioButton type="button" variant="line" onClick={openCall}>
    {children}
  </StudioButton>
);
export default CallButton;