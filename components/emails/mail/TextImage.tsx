import type { CSSProperties, FC } from "react";
import { Img } from "@react-email/components";
import { TEXT_IMAGES, type TextImageName } from "./textImages";
import { assetUrl, BODY_FONT, INK } from "./theme";

type TextImageProps = {
  name: TextImageName;
  color?: string;
  font?: string;
  size?: number;
  adaptive?: boolean;
  margin?: string;
};
// Gmail does not load our fonts, so a text that never changes is a picture with the same text behind it
const TextImage: FC<TextImageProps> = ({ name, color = INK, font = BODY_FONT, size = 17, adaptive, margin = "0" }) => {
  const { text, width, height } = TEXT_IMAGES[name];
  const style: CSSProperties = { display: "block", width: `${width}px`, maxWidth: "100%", height: "auto", margin, border: 0, color, font: `700 ${size}px/1.2 ${font}` };
  return <Img src={assetUrl(`${name}.png`)} width={width} height={height} alt={text} className={adaptive ? "title inv tx" : "title"} style={style} />;
};
export default TextImage;