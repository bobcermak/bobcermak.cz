import { scrollToTarget } from "@/lib/lenis";

const FILE = /\.\w+$/;
const clickedLink = (event: MouseEvent) => (event.target as Element).closest<HTMLAnchorElement>("a[href]");
// Address that this web opens in the same tab, nothing for other webs, files, new tabs and clicks with a key
export const ownUrl = (event: MouseEvent): URL | null => {
  const link = clickedLink(event);
  if (!link?.href || link.hasAttribute("download")) return null;
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return null;
  if (link.target && link.target !== "_self") return null;
  const url = new URL(link.href, window.location.href);
  return url.origin === window.location.origin && !FILE.test(url.pathname) ? url : null;
};
const samePageUrl = (event: MouseEvent): URL | null => {
  const url = ownUrl(event);
  return url?.pathname === window.location.pathname ? url : null;
};
// The address when the click leaves for another page of this web, undefined when the browser alone handles the link
export const leavingUrl = (event: MouseEvent): URL | null | undefined => {
  const url = ownUrl(event);
  if (!url) return clickedLink(event) ? undefined : null;
  return url.pathname === window.location.pathname ? null : url;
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
  document.addEventListener("click", goToTop, true);
  window.addEventListener("click", goToAnchor);
  return () => {
    cancelAnimationFrame(frame);
    document.removeEventListener("click", goToTop, true);
    window.removeEventListener("click", goToAnchor);
  };
};