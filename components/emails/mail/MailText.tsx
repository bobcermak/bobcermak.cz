import type { CSSProperties, FC, ReactNode } from "react";
import { BODY_FONT, BREAK, HEADING_FONT, INK, MUTED } from "./theme";

type MailTextProps = {
  size?: number;
  bold?: boolean | 600;
  heading?: boolean;
  muted?: boolean;
  adaptive?: boolean;
  color?: string;
  margin?: string;
  lineHeight?: number;
  style?: CSSProperties;
  children: ReactNode;
};
const MailText: FC<MailTextProps> = ({ size = 17, bold, heading, muted, adaptive, color, margin = "0 0 14px", lineHeight, style, children }) => (
  <p
    className={muted ? "mu" : adaptive ? "tx" : undefined}
    style={{
      margin,
      fontFamily: heading ? HEADING_FONT : BODY_FONT,
      fontSize: `${size}px`,
      fontWeight: heading || bold === true ? 700 : (bold || 400),
      lineHeight: lineHeight ?? (heading ? 1.2 : 1.55),
      letterSpacing: heading ? "-0.03em" : "normal",
      color: color ?? (muted ? MUTED : INK),
      ...BREAK,
      ...style,
    }}
  >
    {children}
  </p>
);
export default MailText;