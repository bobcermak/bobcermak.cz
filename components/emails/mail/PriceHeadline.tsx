import type { FC } from "react";
import { Img } from "@react-email/components";
import MailText from "./MailText";
import { amountGlyphs, amountSize, GLYPH_SIZE } from "./amount";
import { TEXT_IMAGES } from "./textImages";
import { assetUrl, HEADING_FONT, INK, LIME } from "./theme";

type PriceHeadlineProps = {
  amount: string;
  monthly: string | null;
  lime?: boolean;
};
// The amount is put together from pictures of characters, the same price is in the rows as a text
const PriceHeadline: FC<PriceHeadlineProps> = ({ amount, monthly, lime }) => {
  const color = lime ? LIME : INK;
  const size = amountSize(amount);
  const glyphs = amountGlyphs(amount, lime ? "t" : "l");
  const scale = size / GLYPH_SIZE;
  return (
    <>
      <p className="h" style={{ margin: 0, fontFamily: HEADING_FONT, fontSize: `${size}px`, fontWeight: 700, lineHeight: 1.1, color, whiteSpace: "nowrap" }}>
        {glyphs.includes(undefined)
          ? amount
          : glyphs.map((name, index) => {
              if (!name) return " ";
              const { text, width, height } = TEXT_IMAGES[name];
              const [w, h] = [Math.round(width * scale), Math.round(height * scale)];
              return (
                <Img key={index} src={assetUrl(`${name}.png`)} width={w} height={h} alt={text} className="title g" style={{ display: "inline-block", width: `${w}px`, height: `${h}px`, border: 0, verticalAlign: "top", color }} />
              );
            })}
      </p>
      {monthly && (
        <MailText size={22} bold color={color} margin="4px 0 0">
          {monthly}
        </MailText>
      )}
    </>
  );
};
export default PriceHeadline;