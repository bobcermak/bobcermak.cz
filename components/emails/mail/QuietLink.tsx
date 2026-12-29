import type { FC } from "react";

type QuietLinkProps = {
  href: string;
  color: string;
  children: string;
};
// Gmail colours links blue unless the colour is set on the link and on the text in it
const QuietLink: FC<QuietLinkProps> = ({ href, color, children }) => (
  <a href={href} className="quiet" style={{ color, textDecoration: "none" }}>
    <span style={{ color, textDecoration: "none" }}>{children}</span>
  </a>
);
export default QuietLink;