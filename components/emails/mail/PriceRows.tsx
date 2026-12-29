import type { FC } from "react";
import FixedText from "./FixedText";
import { BODY_FONT, BREAK, HEADING_FONT, LINE, WHITE } from "./theme";
import type { SummaryRow } from "@/lib/calculationSummary";

type PriceRowsProps = {
  rows: SummaryRow[];
};
const PriceRows: FC<PriceRowsProps> = ({ rows }) => (
  <table role="presentation" className="rows" width="100%" cellPadding="0" cellSpacing="0" border={0}>
    <tbody>
      {rows.map(({ label, value, total }) => {
        const cell = { borderTop: `2px solid ${LINE}`, padding: total ? "15px 0" : "13px 0", fontFamily: BODY_FONT, lineHeight: 1.4, color: WHITE };
        return (
          <tr key={`${label}-${value}`}>
            <td style={{ ...cell, ...BREAK, fontSize: total ? "17px" : "16px", fontWeight: total ? 700 : 400 }}>
              <FixedText>{label}</FixedText>
            </td>
            <td
              align="right"
              style={{ ...cell, paddingLeft: "12px", fontSize: total ? "20px" : "16px", fontWeight: 700, fontFamily: total ? HEADING_FONT : BODY_FONT, whiteSpace: "nowrap" }}
            >
              <FixedText>{value}</FixedText>
            </td>
          </tr>
        );
      })}
    </tbody>
  </table>
);
export default PriceRows;