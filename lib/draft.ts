const KEY = "dotaz";
const KEPT_MS = 7 * 86_400_000;

// The unfinished question stays in the browser for 7 days since the last change
export const saveDraft = (text: string) => {
  try {
    if (text.trim()) localStorage.setItem(KEY, JSON.stringify({ t: text, d: Date.now() }));
    else localStorage.removeItem(KEY);
    return true;
  } catch {
    return false;
  }
};
export const readDraft = () => {
  try {
    const stored = JSON.parse(localStorage.getItem(KEY) ?? "null");
    if (typeof stored?.t === "string" && Date.now() - stored.d < KEPT_MS) return stored.t as string;
    localStorage.removeItem(KEY);
  } catch {}
  return "";
};