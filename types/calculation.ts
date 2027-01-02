import type { Price, Selection } from "@/lib/pricing";
import type { FormErrorKind } from "@/types/formState";

export const NOTE_MAX = 1000;
export type SeenPrice = Pick<Price, "oneTime" | "yearly" | "monthly" | "from">;
export type CalculationInput = {
  id: string;
  email: string;
  consent: boolean;
  selection: Selection;
  seen: SeenPrice;
  note?: string;
  company: string;
  elapsedMs: number;
  discount?: string;
};
export type CalculationState =
  | { status: "sent"; confirmationSent: boolean }
  | { status: "price"; price: Price; message?: string }
  | { status: "failed"; kind: FormErrorKind; message: string };