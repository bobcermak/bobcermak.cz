import type { CSSProperties, FC, ReactNode } from "react";
import FixedText from "./FixedText";
import { BODY_FONT, BREAK, HEADING_FONT, MUTED, WHITE } from "./theme";

type MailTextProps = {
  size?: number;
  bold?: boolean | 600;
  heading?: boolean;
  muted?: boolean;
  margin?: string;
  lineHeight?: number;
  style?: CSSProperties;
  children: ReactNode;
};
const MailText: FC<MailTextProps> = ({ size = 17, bold, heading, muted, margin = "0 0 14px", lineHeight, style, children }) => (
  <FixedText>
    <p
      style={{
        margin,
        fontFamily: heading ? HEADING_FONT : BODY_FONT,
        fontSize: `${size}px`,
        fontWeight: heading || bold === true ? 700 : (bold || 400),
        lineHeight: lineHeight ?? (heading ? 1.2 : 1.55),
        letterSpacing: heading ? "-0.03em" : "normal",
        color: muted ? MUTED : WHITE,
        ...BREAK,
        ...style,
      }}
    >
      {children}
    </p>
  </FixedText>
);
export default MailText;