"use client";

import { useEffect, useSyncExternalStore } from "react";
import { FRESH_CHOICE, readChoice, readPreset, stepsOf, type Choice, type StepId } from "@/lib/calculatorChoice";
import { DISCOUNT_EVENT, readSavedDiscount } from "@/lib/discountStore";
import { ownUrl } from "@/lib/motion/pageLinks";
import { NOTE_MAX } from "@/types/calculation";

export type Draft = {
  choice: Choice;
  step: StepId;
  note: string;
  consent: boolean;
  preset: string;
  attempt: { content: string; id: string };
  refused: string;
};
const KEY = "bc-calculator";
const FRESH: Draft = { choice: FRESH_CHOICE, step: "need", note: "", consent: false, preset: "", attempt: { content: "", id: "" }, refused: "" };
const listeners = new Set<() => void>();
let draft: Draft | null = null;
const textOf = (value: unknown) => (typeof value === "string" ? value : "");
// What was kept in the tab is checked again, the price list may have changed since then
const readDraft = (): Draft => {
  let raw: Record<string, unknown> = {};
  try {
    raw = JSON.parse(sessionStorage.getItem(KEY) ?? "{}") ?? {};
  } catch {
  }
  const choice = readChoice(raw.choice);
  const attempt = (raw.attempt ?? {}) as Record<string, unknown>;
  return {
    choice,
    step: stepsOf(choice).find((step) => step === raw.step) ?? "need",
    note: textOf(raw.note).slice(0, NOTE_MAX),
    consent: raw.consent === true,
    preset: textOf(raw.preset),
    attempt: { content: textOf(attempt.content), id: textOf(attempt.id) },
    refused: textOf(raw.refused),
  };
};
export const getDraft = () => (draft ??= readDraft());
export const setDraft = (part: Partial<Draft>) => {
  draft = { ...getDraft(), ...part };
  try {
    sessionStorage.setItem(KEY, JSON.stringify(draft));
  } catch {
  }
  listeners.forEach((listener) => listener());
};
// Starts again after sending, a choice made in the meantime stays
export const clearDraft = (sent: Choice) => {
  const { choice, preset, refused } = getDraft();
  setDraft({ ...FRESH, preset, refused, ...(choice !== sent && { choice }) });
};
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};
export const useDraft = () => useSyncExternalStore(subscribe, getDraft, () => FRESH);
const watchDiscount = (listener: () => void) => {
  window.addEventListener(DISCOUNT_EVENT, listener);
  return () => window.removeEventListener(DISCOUNT_EVENT, listener);
};
// The code found under the lens, a code the server has refused is not used again
export const useDiscountCode = () => {
  const saved = useSyncExternalStore(watchDiscount, readSavedDiscount, () => null);
  const { refused } = useDraft();
  return saved && saved !== refused ? saved : null;
};
export const applyPreset = (search: string) => {
  const choice = readPreset(search);
  if (choice) setDraft({ choice, step: "need", preset: search });
};
// A link with a choice in its address sets the calculator right at the click
export const usePresetLinks = () => {
  useEffect(() => {
    const apply = (event: MouseEvent) => {
      const url = ownUrl(event);
      if (url?.searchParams.has("chci")) applyPreset(url.search);
    };
    window.addEventListener("click", apply, true);
    return () => window.removeEventListener("click", apply, true);
  }, []);
};