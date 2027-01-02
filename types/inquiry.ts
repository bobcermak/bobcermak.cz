import type { FormState } from "./formState";

export type CallWindow = "odpoledne" | "vecer" | "kdykoliv";
export const CALL_WINDOWS: { id: CallWindow; label: string; hours: string; when: string; between: string }[] = [
  { id: "odpoledne", label: "Odpoledne", hours: "15 až 17 h", when: " odpoledne", between: "15:00 a 17:00" },
  { id: "vecer", label: "Večer", hours: "17 až 20 h", when: " večer", between: "17:00 a 20:00" },
  { id: "kdykoliv", label: "Kdykoliv", hours: "15 až 20 h", when: "", between: "15:00 a 20:00" },
];
export const DEFAULT_WINDOW: CallWindow = "kdykoliv";
export const callWindowOf = (id?: string) => CALL_WINDOWS.find((item) => item.id === id) ?? CALL_WINDOWS[2];
export const NAME_MAX = 100;
export const EMAIL_MAX = 200;
export const INQUIRY_TOPIC = "Dotaz";
export type InquiryInput = {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  callWindow?: CallWindow;
  message: string;
  elapsedMs: number;
  company: string;
  promo?: boolean;
};
export type CallInput = {
  id: string;
  phone: string;
  date: string;
  time: string;
  about: string;
  elapsedMs: number;
  company: string;
};
export const ABOUT_MAX = 120;
export type InquiryState = FormState;