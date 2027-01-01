import type { FC } from "react";
import MarkedText from "./MarkedText";
import SiteLink from "./SiteLink";

const DrawnLink: FC<{ href: string; children: string }> = ({ href, children }) => (
  <SiteLink href={href} className="inline-block"><MarkedText>{children}</MarkedText></SiteLink>
);
export default DrawnLink;