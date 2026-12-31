const ROW = "[data-row]";
const SMALL = "(max-width: 900px), (hover: none)";
const LINE = 0.46;
const REACH = 90;
const HOLD = 24;
// On a phone the row that passes the middle of the screen behaves as if the mouse was on it
export const lightMiddleRow = (stage: HTMLElement, onRow: (row: HTMLElement | null) => void) => {
  const small = window.matchMedia(SMALL);
  let current: HTMLElement | null = null;
  let frame = 0;
  const light = (row: HTMLElement | null) => {
    if (row === current) return;
    current?.removeAttribute("data-lit");
    row?.setAttribute("data-lit", "");
    current = row;
    onRow(row);
  };
  const look = () => {
    frame = 0;
    if (!small.matches || document.querySelector("dialog[open]")) return light(null);
    const line = window.innerHeight * LINE;
    let best: HTMLElement | null = null;
    let nearest = REACH;
    stage.querySelectorAll<HTMLElement>(ROW).forEach((row) => {
      const box = (row.querySelector("[data-preview-name]") ?? row).getBoundingClientRect();
      if (!box.height || box.bottom < 0 || box.top > window.innerHeight) return;
      const distance = box.top <= line && box.bottom >= line ? 0 : Math.min(Math.abs(box.top - line), Math.abs(box.bottom - line));
      const felt = row === current ? distance - HOLD : distance;
      if (felt >= nearest) return;
      nearest = felt;
      best = row;
    });
    light(best);
  };
  const ask = () => {
    if (!frame) frame = requestAnimationFrame(look);
  };
  const events = new AbortController();
  const { signal } = events;
  window.addEventListener("scroll", ask, { passive: true, signal });
  window.addEventListener("resize", ask, { signal });
  small.addEventListener("change", ask, { signal });
  ask();
  return () => {
    events.abort();
    cancelAnimationFrame(frame);
    light(null);
  };
};