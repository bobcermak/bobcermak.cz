export type Surface = "light" | "dark" | "lime";
export type HeaderLook = {
  surface: Surface;
  compact: boolean;
  priceShown: boolean;
  logoHidden: boolean;
  linksShown: boolean;
  linksSolid: boolean;
};
const HEADER_LINE = 48;
const TOP_ZONE = 90;
const surfaceUnderHeader = (): Surface => {
  const surfaces = [...document.querySelectorAll<HTMLElement>("main [data-surface], footer[data-surface]")];
  const under = surfaces.filter((element) => {
    const box = element.getBoundingClientRect();
    return box.top < HEADER_LINE && box.bottom > HEADER_LINE;
  });
  return (under.at(-1)?.dataset.surface as Surface | undefined) ?? "light";
};
const logoIsCovered = () => {
  const box = document.querySelector("[data-footer-mark]")?.getBoundingClientRect();
  return !!box && box.top < 92 && box.bottom > 10;
};
// Reports how the header should look for the current place on the page and direction of scrolling
export const watchHeader = (nav: HTMLElement, onChange: (update: (look: HeaderLook) => HeaderLook) => void) => {
  let last = window.scrollY;
  let travelled = 0;
  let frame = 0;
  const read = () => {
    frame = 0;
    const y = window.scrollY;
    const step = y - last;
    last = y;
    if (step) travelled = Math.sign(step) === Math.sign(travelled) ? travelled + step : step;
    const atTop = y <= TOP_ZONE;
    const inUse = nav.matches(":hover, :focus-within");
    const cover = document.querySelector("[data-hero-cover]");
    const measured = {
      surface: surfaceUnderHeader(),
      compact: !atTop,
      priceShown: !cover || cover.getBoundingClientRect().top < 120,
      logoHidden: logoIsCovered(),
    };
    const hide = travelled > 24 && y > 120 && !inUse;
    const show = atTop || travelled < -50;
    onChange((look) => {
      const linksShown = show || (look.linksShown && !hide);
      const linksSolid = linksShown ? !atTop : look.linksSolid;
      const next = { ...measured, linksShown, linksSolid };
      const same = (Object.keys(next) as (keyof HeaderLook)[]).every((key) => next[key] === look[key]);
      return same ? look : next;
    });
  };
  const queue = () => {
    if (!frame) frame = requestAnimationFrame(read);
  };
  const main = document.querySelector("main");
  const content = new MutationObserver(queue);
  if (main) content.observe(main, { childList: true });
  window.addEventListener("scroll", queue, { passive: true });
  window.addEventListener("resize", queue);
  read();
  return () => {
    cancelAnimationFrame(frame);
    content.disconnect();
    window.removeEventListener("scroll", queue);
    window.removeEventListener("resize", queue);
  };
};