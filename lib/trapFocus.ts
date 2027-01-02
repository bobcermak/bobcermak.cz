import type { KeyboardEvent } from "react";

// Tab goes round inside an opened window and never leaves for the browser
export const trapFocus = (event: KeyboardEvent<HTMLElement>, stopsSelector: string) => {
  if (event.key !== "Tab") return;
  const stops = [...event.currentTarget.querySelectorAll<HTMLElement>(stopsSelector)].filter((stop) => !stop.closest("[inert]"));
  const [edge, next] = event.shiftKey ? [stops[0], stops.at(-1)] : [stops.at(-1), stops[0]];
  if (document.activeElement !== edge) return;
  event.preventDefault();
  next?.focus();
};