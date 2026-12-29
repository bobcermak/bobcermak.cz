import type { FC } from "react";
import MailText from "./MailText";
import { amountSize, HEADING_FONT, INK } from "./theme";

type PriceHeadlineProps = {
  amount: string;
  monthly: string | null;
  color?: string;
};
const PriceHeadline: FC<PriceHeadlineProps> = ({ amount, monthly, color = INK }) => (
  <>
    <p
      className="h"
      style={{ margin: 0, fontFamily: HEADING_FONT, fontSize: `${amountSize(amount, 56)}px`, fontWeight: 700, lineHeight: 1.02, letterSpacing: "-0.05em", color, whiteSpace: "nowrap" }}
    >
      {amount}
    </p>
    {monthly && (
      <MailText size={22} bold color={color} margin="8px 0 0">
        {monthly}
      </MailText>
    )}
  </>
);
export default PriceHeadline;