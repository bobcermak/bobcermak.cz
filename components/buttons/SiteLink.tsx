import Link from "next/link";
import type { ComponentPropsWithRef, FC } from "react";

type SiteLinkProps = Omit<ComponentPropsWithRef<"a">, "href"> & { href: string };
const SiteLink: FC<SiteLinkProps> = ({ href, ...rest }) => {
  if (href.startsWith("/")) return <Link href={href} scroll={href.includes("#") ? false : undefined} {...rest}/>;
  const external = href.startsWith("http");
  return <a href={href} target={external ? "_blank" : undefined} rel={external ? "noopener noreferrer" : undefined} {...rest}/>;
};
export default SiteLink;