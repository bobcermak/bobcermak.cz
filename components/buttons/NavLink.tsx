"use client";

import type { ComponentPropsWithRef, FC } from "react";
import { usePathname } from "next/navigation";
import BrushText from "./BrushText";
import HeldText from "./HeldText";
import SiteLink from "./SiteLink";

const NavLink: FC<ComponentPropsWithRef<typeof SiteLink>> = ({ children, ...rest }) => {
  const current = usePathname() === rest.href;
  const Text = current ? HeldText : BrushText;

  return (
    <SiteLink aria-current={current ? "page" : undefined} {...rest}>
      <Text>{children}</Text>
    </SiteLink>
  );
};
export default NavLink;