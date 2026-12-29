import type { FC, ReactNode } from "react";
import { bg, fill, INK, LIME, PANEL, WHITE } from "./theme";

const TONES = { ink: INK, panel: PANEL, lime: LIME };
type BandProps = {
  tone?: keyof typeof TONES;
  padding?: string;
  children: ReactNode;
};
const Band: FC<BandProps> = ({ tone = "ink", padding = "30px 36px", children }) => {
  const background = TONES[tone];
  return (
    <tr>
      <td className="p" {...bg(background)} style={{ ...fill(background), color: tone === "lime" ? INK : WHITE, padding }}>
        {children}
      </td>
    </tr>
  );
};
export default Band;