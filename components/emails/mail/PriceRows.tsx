import type { FC } from "react";
import { BODY_FONT, BREAK, HEADING_FONT, INK } from "./theme";
import type { SummaryRow } from "@/lib/calculationSummary";

type PriceRowsProps = {
  rows: SummaryRow[];
};
const PriceRows: FC<PriceRowsProps> = ({ rows }) => (
  <table role="presentation" className="rows" width="100%" cellPadding="0" cellSpacing="0" border={0}>
    <tbody>
      {rows.map(({ label, value, total }) => {
        const cell = { borderTop: `2px solid ${INK}`, padding: total ? "15px 0" : "13px 0", fontFamily: BODY_FONT, lineHeight: 1.4, color: INK };
        return (
          <tr key={`${label}-${value}`}>
            <td className="tx ln" style={{ ...cell, ...BREAK, fontSize: total ? "17px" : "16px", fontWeight: total ? 700 : 400 }}>
              {label}
            </td>
            <td
              className="tx ln"
              align="right"
              style={{ ...cell, paddingLeft: "12px", fontSize: total ? "20px" : "16px", fontWeight: 700, fontFamily: total ? HEADING_FONT : BODY_FONT, whiteSpace: "nowrap" }}
            >
              {value}
            </td>
          </tr>
        );
      })}
    </tbody>
  </table>
);
export default PriceRows;