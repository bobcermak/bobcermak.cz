import { MISSING } from "./contact";

export type Review = {
  after: string;
  quote: string;
  name: string;
  company?: string;
  photo?: string;
  video?: string;
  sample?: boolean;
};
export const REVIEWS: Review[] = [
  { after: "dpf-renovace", quote: "Sem přijde recenze klienta, jedna nebo dvě věty.", name: `Jméno a podnik ${MISSING}`, sample: true },
];