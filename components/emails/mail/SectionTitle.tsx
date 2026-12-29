import type { FC } from "react";
import TextImage from "./TextImage";
import type { TextImageName } from "./textImages";
import { HEADING_FONT, INK } from "./theme";

type SectionTitleProps = {
  name: TextImageName;
  color?: string;
  adaptive?: boolean;
  margin?: string;
};
const SectionTitle: FC<SectionTitleProps> = ({ name, color = INK, adaptive, margin = "0 0 16px" }) => (
  <h2 style={{ margin, padding: 0, color, fontSize: "22px", lineHeight: 1.2 }}>
    <TextImage name={name} color={color} font={HEADING_FONT} size={22} adaptive={adaptive} />
  </h2>
);
export default SectionTitle;