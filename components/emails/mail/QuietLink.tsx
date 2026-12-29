import type { FC } from "react";

type QuietLinkProps = {
  href: string;
  children: string;
};
// Gmail turns a bare address into a blue link, an own link keeps the colour of the text
const QuietLink: FC<QuietLinkProps> = ({ href, children }) => (
  <a href={href} className="quiet" style={{ color: "inherit", textDecoration: "none" }}>
    {children}
  </a>
);
export default QuietLink;