"use client";

import { useCallback, useEffect, useState } from "react";

export type Known = { name?: string; email?: string; phone?: string };
const KEY = "bc-known";
const EVENT = "bc-known";
export const readKnown = (): Known => {
  try {
    return JSON.parse(sessionStorage.getItem(KEY) ?? "{}") ?? {};
  } catch {
    return {};
  }
};
export const keepKnown = (next: Known) => {
  try {
    sessionStorage.setItem(KEY, JSON.stringify({ ...readKnown(), ...next }));
  } catch {
    return;
  }
  window.dispatchEvent(new Event(EVENT));
};
// A field filled in one form is filled in the others too, only until the tab is closed
export const useKnownField = (key: "name" | "email") => {
  const [value, setValue] = useState("");

  useEffect(() => {
    const fill = () => setValue((current) => current || (readKnown()[key] ?? ""));
    fill();
    window.addEventListener(EVENT, fill);
    return () => window.removeEventListener(EVENT, fill);
  }, [key]);
  const keep = useCallback(() => {
    const typed = value.trim();
    if (key === "name" || /.+@.+\..+/.test(typed)) keepKnown({ [key]: typed });
  }, [key, value]);
  return [value, setValue, keep] as const;
};