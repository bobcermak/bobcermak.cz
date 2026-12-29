import type { FC } from "react";
import AmountImages from "./AmountImages";
import { amountSize } from "./amount";

type PriceHeadlineProps = {
  amount: string;
  monthly: string | null;
  lime?: boolean;
};
const PriceHeadline: FC<PriceHeadlineProps> = ({ amount, monthly, lime }) => (
  <>
    <AmountImages text={amount} size={amountSize(amount)} lime={lime} main />
    {monthly && <AmountImages text={monthly} size={24} lime={lime} margin="6px 0 0" />}
  </>
);
export default PriceHeadline;