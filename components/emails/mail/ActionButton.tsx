import type { FC } from "react";
import { Button } from "@react-email/components";
import { bg, BODY_FONT, INK, SHARP, WHITE } from "./theme";

type ActionButtonProps = {
  href: string;
  label: string;
  background?: string;
  color?: string;
  className?: string;
};
// The arrow sits in its own box, the sharp corner is bottom left
const ActionButton: FC<ActionButtonProps> = ({ href, label, background = INK, color = WHITE, className }) => {
  const cell = { backgroundColor: background, borderRadius: SHARP(16) };
  const link = { display: "block", color, fontFamily: BODY_FONT, fontSize: "17px", fontWeight: 700, lineHeight: "1.2", textDecoration: "none" };
  return (
    <table role="presentation" cellPadding="0" cellSpacing="0" border={0}>
      <tbody>
        <tr>
          <td className={className} {...bg(background)} style={cell}>
            <Button href={href} style={{ ...link, padding: "17px 26px" }}>
              {label}
            </Button>
          </td>
          <td width="4" />
          <td className={className} {...bg(background)} style={cell}>
            <Button href={href} aria-hidden="true" data-skip-in-text="true" tabIndex={-1} style={{ ...link, padding: "17px 18px" }}>
              →
            </Button>
          </td>
        </tr>
      </tbody>
    </table>
  );
};
export default ActionButton;