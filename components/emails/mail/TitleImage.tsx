import type { CSSProperties, FC } from "react";
import { Img } from "@react-email/components";
import { assetUrl, HEADING_FONT } from "./theme";

const TITLES = {
  rows: { file: "n-rozpis.png", text: "Co se do ceny počítá", width: 276 },
  choice: { file: "n-vyber.png", text: "Co si vybral", width: 157 },
  steps: { file: "n-dal.png", text: "Co bude dál", width: 159 },
  price: { file: "n-cena.png", text: "Mezitím si spočítejte cenu.", width: 353 },
};
type TitleImageProps = {
  title: keyof typeof TITLES;
  color: string;
  adaptive?: boolean;
  margin?: string;
};
// Gmail does not load our font, so a heading that never changes is a picture with the same text behind it
const TitleImage: FC<TitleImageProps> = ({ title, color, adaptive, margin = "0 0 16px" }) => {
  const { file, text, width } = TITLES[title];
  const style: CSSProperties = { display: "block", width: `${width}px`, maxWidth: "100%", height: "auto", border: 0, color, font: `700 22px/1.2 ${HEADING_FONT}` };
  return (
    <h2 className={adaptive ? "tx" : undefined} style={{ margin, padding: 0, color, fontSize: "22px", lineHeight: 1.2 }}>
      <Img src={assetUrl(file)} width={width} height={31} alt={text} className={adaptive ? "title inv tx" : "title"} style={style} />
    </h2>
  );
};
export default TitleImage;