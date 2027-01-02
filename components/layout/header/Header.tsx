"use client";

import { useCallback, useRef, useState, type FC } from "react";
import { usePathname } from "next/navigation";
import { useGSAP } from "@gsap/react";
import NavLink from "@/components/buttons/NavLink";
import StudioButton from "@/components/buttons/StudioButton";
import Menu from "@/components/layout/menu/Menu";
import PricePanel from "@/components/layout/menu/PricePanel";
import { usePresetLinks } from "@/lib/calculatorStore";
import { watchHeader, type HeaderLook } from "@/lib/motion/headerScroll";
import { introStarted } from "@/lib/motion/intro";
import { createSwallow } from "@/lib/motion/swallow";
import { motionAllowed } from "@/lib/motion/setup";
import { fitWholePixels } from "@/lib/motion/wholePixels";
import { createWorm } from "@/lib/motion/worm";
import { HEADER_LINKS, PRICE_LABEL } from "@/types/navigation";
import Logo from "./Logo";
import WormMark, { WORM_BUTTON } from "./WormMark";

const BUTTON_GAP = 10;
const RESIZE_WAIT_MS = 150;
const LINKS_WAIT_MS = 1000;
const NAV = [
  "relative -z-1 hidden h-14.5 items-center gap-0.5 px-2 font-text text-[17px]/[1.1] font-bold text-ink wide:flex",
  "[--brush-inset:-0.45em_-11px_-0.4em] [--hold-inset:-9px_-11px] [transition:color_0.25s,translate_0.42s_var(--ease-studio)] motion-reduce:transition-none",
  "group-data-price/bar:-translate-x-[var(--price-width,238px)]",
  "data-solid:[--hold-color:var(--color-lime)] over-dark:[--hold-color:var(--color-lime)] over-dark:data-solid:[--hold-color:var(--color-ink)]",
  "data-solid:text-paper over-lime:not-data-solid:[--brush-paint:var(--color-paper)]",
  "over-dark:text-paper over-dark:data-solid:text-ink over-dark:data-solid:[--brush-paint:var(--color-paper)]",
].join(" ");
const NAV_BASE = [
  "before:absolute before:inset-0 before:-z-1 before:origin-right before:rounded-button before:bg-ink before:opacity-0",
  "before:[transition:opacity_0.25s,translate_0.46s_var(--ease-studio),scale_0.46s_var(--ease-studio),background_0.2s] motion-reduce:before:transition-none",
  "data-solid:before:opacity-100 data-solid:not-data-shown:before:translate-x-10 data-solid:not-data-shown:before:scale-x-0",
  "over-dark:data-solid:before:bg-lime",
].join(" ");
const PRICE = [
  "invisible absolute top-0 right-17 opacity-0 [transition:opacity_0.25s,visibility_0.25s] motion-reduce:transition-none",
  "group-data-price/bar:visible group-data-price/bar:opacity-100 max-mid:hidden",
].join(" ");
const MENU_BUTTON = [
  "relative animate-pop bg-ink text-lime [animation-delay:0.35s] motion-reduce:animate-none active:rounded-[20px] over-dark:bg-lime over-dark:text-ink",
  "before:absolute before:inset-0 before:rounded-[inherit] hover:before:animate-ring motion-reduce:hover:before:animate-none",
].join(" ");
const Header: FC = () => {
  const pathname = usePathname();
  const [opened, setOpened] = useState<{ at: string; window: "menu" | "price" } | null>(null);
  const menuOpen = opened?.window === "menu";
  if (opened && opened.at !== pathname) setOpened(null);
  const [ready, setReady] = useState(false);
  const [linksOut, setLinksOut] = useState(false);
  const [look, setLook] = useState<HeaderLook>({
    surface: "light",
    compact: false,
    priceShown: pathname !== "/",
    logoHidden: false,
    linksShown: true,
    linksSolid: false,
  });
  const navRef = useRef<HTMLElement>(null);
  const priceRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const wormRef = useRef<SVGSVGElement>(null);
  const crossRef = useRef<SVGSVGElement>(null);
  const priceShownRef = useRef(look.priceShown);
  const wormMotion = useRef<ReturnType<typeof createWorm> | null>(null);
  const swallowMotion = useRef<ReturnType<typeof createSwallow> | null>(null);
  const originRef = useRef<HTMLElement>(null);
  const menuCopyRef = useRef<HTMLElement>(null);
  const closeMenu = useCallback(() => setOpened((now) => (now?.window === "menu" ? null : now)), []);
  const closePrice = useCallback(() => setOpened((now) => (now?.window === "price" ? null : now)), []);
  const openPrice = (origin: HTMLElement | null, menuCopy: HTMLElement | null = null) => {
    originRef.current = origin;
    menuCopyRef.current = menuCopy;
    setOpened({ at: pathname, window: "price" });
  };
  usePresetLinks();


  useGSAP(() => {
    const [nav, price, button, worm, cross] = [navRef, priceRef, buttonRef, wormRef, crossRef].map((ref) => ref.current);
    if (!nav || !price || !button || !worm || !cross) return;
    const drawn = createWorm(button as HTMLElement, [worm, cross] as SVGSVGElement[]);
    const priceWidth = () => (price as HTMLElement).offsetWidth + BUTTON_GAP;
    const swallow = createSwallow({
      nav: nav as HTMLElement,
      mouth: button as HTMLElement,
      shift: () => (priceShownRef.current ? -priceWidth() : 0),
      startHidden: true,
      onGulp: drawn.kick,
    });
    wormMotion.current = drawn;
    swallowMotion.current = swallow;
    let timer = 0;
    let alive = true;
    const measure = () => {
      fitWholePixels([...nav.children] as HTMLElement[]);
      (nav as HTMLElement).style.setProperty("--price-width", `${priceWidth()}px`);
      swallow.rebuild();
    };
    const wait = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(measure, RESIZE_WAIT_MS);
    };
    document.fonts.ready.then(() => alive && wait());
    window.addEventListener("resize", wait);
    setReady(true);
    let linksTimer = 0;
    introStarted().then(() => {
      if (alive) linksTimer = window.setTimeout(() => setLinksOut(true), motionAllowed() ? LINKS_WAIT_MS : 0);
    });
    return () => {
      alive = false;
      window.clearTimeout(timer);
      window.clearTimeout(linksTimer);
      window.removeEventListener("resize", wait);
      swallow.destroy();
      drawn.destroy();
    };
  }, []);
  useGSAP(() => {
    if (navRef.current) return watchHeader(navRef.current, setLook);
  }, { dependencies: [pathname], revertOnUpdate: true });
  useGSAP(() => {
    priceShownRef.current = look.priceShown;
    swallowMotion.current?.rebuild();
  }, [look.priceShown]);
  useGSAP(() => swallowMotion.current?.setHidden(!look.linksShown || !linksOut), [look.linksShown, linksOut]);
  useGSAP(() => wormMotion.current?.setOpen(menuOpen), [menuOpen]);
  return (
    <header data-surface={look.surface} data-ready={ready || undefined}>
      <Logo surface={look.surface} compact={look.compact} hidden={look.logoHidden}/>
      <div data-price={look.priceShown || undefined} className="group/bar fixed top-4.5 right-[round(var(--spacing-side),1px)] isolate z-50 flex gap-2.5 tracking-normal max-mid:top-3.5">
        <nav
          ref={navRef}
          aria-label="Hlavní menu"
          inert={!look.linksShown}
          data-shown={look.linksShown || undefined}
          data-solid={look.linksSolid || undefined}
          className={`${NAV} ${NAV_BASE}`}
        >
          {HEADER_LINKS.map((link) => (
            <NavLink key={link.href} href={link.href} className="relative flex min-h-12 items-center px-3.25 whitespace-nowrap">
              {link.label}
            </NavLink>
          ))}
        </nav>
        <div ref={priceRef} className={PRICE}>
          <StudioButton type="button" variant={look.surface === "dark" ? "lime" : "ink"} icon="calculator" pull={3} opens onClick={({ currentTarget }) => openPrice(currentTarget)}>
            {PRICE_LABEL}
          </StudioButton>
        </div>
        <button
          ref={buttonRef}
          type="button"
          aria-label="Otevřít menu"
          aria-haspopup="dialog"
          aria-expanded={menuOpen}
          onClick={() => setOpened({ at: pathname, window: "menu" })}
          className={`${WORM_BUTTON} ${MENU_BUTTON}`}
        >
          <WormMark ref={wormRef}/>
        </button>
      </div>
      <Menu open={menuOpen} onClose={closeMenu} onPrice={(copy) => openPrice(buttonRef.current, copy)} buttonRef={buttonRef} crossRef={crossRef}/>
      <PricePanel open={opened?.window === "price"} originRef={originRef} menuCopyRef={menuCopyRef} onClose={closePrice}/>
    </header>
  );
};
export default Header;