import type { FC } from "react";
import TextImage from "./TextImage";
import type { TextImageName } from "./textImages";
import { bg, BODY_FONT, fill, INK, LIME, SHARP } from "./theme";

type ActionButtonProps = {
  href: string;
  label: TextImageName;
};
// The arrow sits in its own box, the sharp corner is bottom left
const ActionButton: FC<ActionButtonProps> = ({ href, label }) => {
  const cell = (padding: string) => ({ ...fill(LIME), borderRadius: SHARP(16), msoPaddingAlt: padding });
  const link = { display: "block", color: INK, fontFamily: BODY_FONT, fontSize: "17px", fontWeight: 700, lineHeight: "1.2", textDecoration: "none" };
  return (
    <table role="presentation" cellPadding="0" cellSpacing="0" border={0}>
      <tbody>
        <tr>
          <td {...bg(LIME)} style={cell("15px 24px")}>
            <a href={href} style={{ ...link, padding: "15px 24px" }}>
              <TextImage name={label} />{" "}
            </a>
          </td>
          <td width="4" />
          <td {...bg(LIME)} style={cell("15px 18px")}>
            <a href={href} aria-hidden="true" data-skip-in-text="true" tabIndex={-1} style={{ ...link, padding: "15px 18px" }}>
              <TextImage name="b-sipka-cerna" />
            </a>
          </td>
        </tr>
      </tbody>
    </table>
  );
};
export default ActionButton;