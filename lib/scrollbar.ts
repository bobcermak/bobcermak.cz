const ATTRIBUTE = "data-scrollbar";
const GIVE_UP_MS = 10_000;
// Hides the scrollbar before the first paint so the page does not jump, and returns it when the drawn line never comes
export const SCROLLBAR_SCRIPT = `(function(){var e=document.documentElement;e.setAttribute("${ATTRIBUTE}","wait");setTimeout(function(){if(e.getAttribute("${ATTRIBUTE}")==="wait")e.removeAttribute("${ATTRIBUTE}")},${GIVE_UP_MS})})();`;
export const replaceScrollbar = () => {
  document.documentElement.setAttribute(ATTRIBUTE, "drawn");
  return () => document.documentElement.removeAttribute(ATTRIBUTE);
};