import { scrollToTarget } from "@/lib/lenis";

const samePageUrl = (event: MouseEvent): URL | null => {
  const link = (event.target as HTMLElement).closest("a");
  if (!link?.href || link.hasAttribute("download")) return null;
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return null;
  if (link.target && link.target !== "_self") return null;
  const url = new URL(link.href);
  const same = url.origin === window.location.origin && url.pathname === window.location.pathname;
  return same ? url : null;
};
// Scrolls smoothly to anchors on the same page and to its top when a link leads to the page itself
export const followPageLinks = () => {
  let frame = 0;
  const goTo = (target: HTMLElement | 0) => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => scrollToTarget(target));
  };
  const goToTop = (event: MouseEvent) => {
    const url = samePageUrl(event);
    if (!url || url.hash || url.search !== window.location.search) return;
    event.preventDefault();
    if (window.location.hash) window.history.replaceState(window.history.state, "", `${url.pathname}${url.search}`);
    goTo(0);
  };
  const goToAnchor = (event: MouseEvent) => {
    const url = samePageUrl(event);
    const target = url?.hash ? document.getElementById(url.hash.slice(1)) : null;
    if (!url || !target) return;
    if (url.search === window.location.search) event.preventDefault();
    goTo(target);
  };
  window.addEventListener("click", goToTop, true);
  window.addEventListener("click", goToAnchor);
  return () => {
    cancelAnimationFrame(frame);
    window.removeEventListener("click", goToTop, true);
    window.removeEventListener("click", goToAnchor);
  };
};