import { motionAllowed } from "./setup";

// Puts back an element that React has just removed, so it can leave with an animation
export const leaveLater = (element: HTMLElement, play: () => Animation) => {
  const home = element.parentElement;
  queueMicrotask(() => {
    if (element.isConnected || !home?.isConnected || !motionAllowed()) return;
    element.inert = true;
    element.setAttribute("aria-hidden", "true");
    home.append(element);
    play().onfinish = () => element.remove();
  });
};