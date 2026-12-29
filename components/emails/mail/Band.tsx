import type { FC, ReactNode } from "react";
import { bg, INK, LIME, SOFT, WHITE } from "./theme";

const TONES = {
  white: { background: WHITE, color: INK, className: "p w" },
  soft: { background: SOFT, color: INK, className: "p s" },
  lime: { background: LIME, color: INK, className: "p l" },
  ink: { background: INK, color: WHITE, className: "p k" },
};
type BandProps = {
  tone?: keyof typeof TONES;
  padding?: string;
  children: ReactNode;
};
const Band: FC<BandProps> = ({ tone = "white", padding = "30px 36px", children }) => {
  const { background, color, className } = TONES[tone];
  return (
    <tr>
      <td className={className} {...bg(background)} style={{ backgroundColor: background, color, padding }}>
        {children}
      </td>
    </tr>
  );
};
export default Band;