const ATTRIBUTE = "data-folds";
const GIVE_UP_MS = 5000;
// Keeps answers folded from the first paint, and unfolds them all when the script of the page never comes
export const FOLDS_SCRIPT = `(function(){var e=document.documentElement;e.setAttribute("${ATTRIBUTE}","wait");setTimeout(function(){if(e.getAttribute("${ATTRIBUTE}")==="wait")e.removeAttribute("${ATTRIBUTE}")},${GIVE_UP_MS})})();`;
export const holdFolds = () => document.documentElement.setAttribute(ATTRIBUTE, "ready");