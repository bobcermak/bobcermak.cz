export type Deadline = (limitMs: number) => AbortSignal;

// Gives every call its own time limit, but never more than what is left of the whole
export const startDeadline = (totalMs: number): Deadline => {
  const end = Date.now() + totalMs;
  return (limitMs) => AbortSignal.timeout(Math.max(0, Math.min(limitMs, end - Date.now())));
};