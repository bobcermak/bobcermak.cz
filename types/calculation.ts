import type { Price, Selection } from "@/lib/pricing";
import type { FormErrorKind } from "@/types/formState";

export type SeenPrice = Pick<Price, "oneTime" | "yearly" | "monthly" | "from">;
export type CalculationInput = {
  id: string;
  email: string;
  consent: boolean;
  selection: Selection;
  seen: SeenPrice;
  company: string;
  elapsedMs: number;
};
export type CalculationState =
  | { status: "sent"; confirmationSent: boolean }
  | { status: "price"; price: Price }
  | { status: "failed"; kind: FormErrorKind; message: string };