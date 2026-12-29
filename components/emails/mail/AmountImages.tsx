import type { FC } from "react";
import { Img } from "@react-email/components";
import { amountGlyphs, GLYPH_SIZE } from "./amount";
import { TEXT_IMAGES, TEXT_VERSION } from "./textImages";
import { assetUrl, HEADING_FONT, INK, LIME } from "./theme";

type AmountImagesProps = {
  text: string;
  size: number;
  lime?: boolean;
  main?: boolean;
  margin?: string;
};
// An amount put together from pictures of characters, the same price is in the rows as a text
const AmountImages: FC<AmountImagesProps> = ({ text, size, lime, main, margin = "0" }) => {
  const color = lime ? LIME : INK;
  const glyphs = amountGlyphs(text, lime ? "t" : "l");
  const scale = size / GLYPH_SIZE;
  return (
    <p className={main ? "h" : undefined} style={{ margin, fontFamily: HEADING_FONT, fontSize: `${size}px`, fontWeight: 700, lineHeight: 1.1, color, whiteSpace: "nowrap" }}>
      {glyphs.includes(undefined)
        ? text
        : glyphs.map((name, index) => {
            if (!name) return " ";
            const { text: alt, width, height } = TEXT_IMAGES[name];
            const [w, h] = [Math.round(width * scale), Math.round(height * scale)];
            return (
              <Img key={index} src={assetUrl(`${name}-${TEXT_VERSION}.png`)} width={w} height={h} alt={alt} className={main ? "title g" : "title"} style={{ display: "inline-block", width: `${w}px`, height: `${h}px`, border: 0, verticalAlign: "top", color }} />
            );
          })}
    </p>
  );
};
export default AmountImages;