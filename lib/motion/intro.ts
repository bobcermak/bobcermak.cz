const ATTRIBUTE = "data-intro";
const GIVE_UP_MS = 2000;
const FONT_WAIT_MS = 600;
const IDLE_WAIT_MS = 300;
// Holds the opening animations until the page is ready, without this script they play at once
export const INTRO_SCRIPT = `(function(){var e=document.documentElement;if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;e.setAttribute("${ATTRIBUTE}","wait");setTimeout(function(){e.setAttribute("${ATTRIBUTE}","play")},${GIVE_UP_MS})})();`;
const after = (wait: number) => new Promise<void>((resolve) => window.setTimeout(resolve, wait));
const idle = () =>
  new Promise<void>((resolve) => {
    if ("requestIdleCallback" in window) window.requestIdleCallback(() => resolve(), { timeout: IDLE_WAIT_MS });
    else resolve();
  });
const nextFrame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
const release = async () => {
  const root = document.documentElement;
  if (root.getAttribute(ATTRIBUTE) !== "wait") return;
  await Promise.race([document.fonts.ready, after(FONT_WAIT_MS)]);
  await idle();
  await nextFrame();
  await nextFrame();
  root.setAttribute(ATTRIBUTE, "play");
};
let started: Promise<void> | null = null;
// Starts the opening animations once the browser stops being busy with loading
export const introStarted = () => (started ??= release());