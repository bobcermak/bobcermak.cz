"use client";

import { useRef, type FC, type KeyboardEvent, type MouseEvent, type RefObject } from "react";
import { useGSAP } from "@gsap/react";
import NavLink from "@/components/buttons/NavLink";
import SiteLink from "@/components/buttons/SiteLink";
import StudioButton from "@/components/buttons/StudioButton";
import Icon from "@/components/icons/Icon";
import Logo from "@/components/layout/header/Logo";
import WormMark, { WORM_BUTTON } from "@/components/layout/header/WormMark";
import { lockScroll, unlockScroll } from "@/lib/lenis";
import { createKnotColors } from "@/lib/motion/knotColors";
import { createMenuItems } from "@/lib/motion/menuItems";
import { createRings } from "@/lib/motion/rings";
import { CONTACT_EMAIL, CONTACT_PHONE, CONTACT_PHONE_HREF, SOCIAL_LINKS } from "@/types/contact";
import { MENU_LINKS, PRICE_HREF, PRICE_LABEL } from "@/types/navigation";

const DIALOG = [
  "fixed inset-0 z-95 m-0 size-full max-h-none max-w-none overflow-hidden overscroll-contain border-0 bg-transparent p-0",
  "font-text tracking-normal text-paper backdrop:bg-transparent data-closing:pointer-events-none data-closing:block",
].join(" ");
const LAYER = "absolute inset-0 contain-layout contain-paint";
const PANEL = "bottom-auto flex h-svh min-h-full flex-col bg-ink px-side pt-4.5 pb-[clamp(14px,3vh,34px)] max-mid:pt-3.5";
const CONTENT = [
  "grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)_auto] content-center items-end gap-10 pb-[3vh]",
  "max-mid:grid-cols-[minmax(0,1fr)] max-mid:grid-rows-[minmax(0,1fr)_auto] max-mid:content-stretch max-mid:items-start max-mid:gap-3 max-mid:pb-0",
  "short:grid-cols-[minmax(0,1fr)_auto] short:grid-rows-[auto] short:content-center short:items-end",
].join(" ");
const LINK = [
  "[--hold-color:var(--color-lime)] [--hold-corner:max(9px,0.21em)] [--hold-inset:0.02em_-0.24em_0] [--hold-line:max(3px,0.06em)]",
  "-ml-[0.5em] block w-max max-w-[calc(100%+0.5em)] py-[0.1em] pr-[1.4em] pl-[0.5em] font-heading font-semibold tracking-heading max-mid:py-[0.32em] short:py-[0.05em]",
  "text-[length:min(6vw,calc((100vh-150px)/8.6),150px)]/[1.18]",
  "max-mid:text-[length:min(8vw,calc((100svh-330px)/10.9),60px)] short:text-[length:min(6vw,calc((100svh-96px)/8))]",
].join(" ");
const CONTACTS = [
  "grid justify-items-start gap-3 text-[19px]/[1.5] max-mid:gap-1 max-mid:text-[17px] short:gap-0.5 short:text-[15px]",
  "max-mid:*:last:mt-2",
].join(" ");
const CONTACT = [
  "relative isolate py-1.25 font-semibold max-mid:flex max-mid:min-h-11 max-mid:items-center max-mid:py-0 short:min-h-9",
  "[transition:color_0.25s_0.05s,translate_0.45s_var(--ease-spring),rotate_0.45s_var(--ease-spring)] motion-reduce:transition-none",
  "hover:translate-x-4 hover:-rotate-2 hover:text-ink focus-visible:text-ink active:text-ink",
  "motion-reduce:hover:translate-none motion-reduce:hover:rotate-none",
  "before:absolute before:-inset-x-5 before:-inset-y-1 before:-z-1 before:bg-lime",
  "before:mask-(--brush) before:mask-size-[100%_100%] before:mask-no-repeat",
  "before:[clip-path:inset(0_100%_0_0)] before:[transition:clip-path_0.4s_cubic-bezier(0.5,0,0.2,1)] motion-reduce:before:transition-none",
  "hover:before:[clip-path:inset(0)] focus-visible:before:[clip-path:inset(0)] active:before:[clip-path:inset(0)]",
].join(" ");
const SOCIAL = [
  "group/social relative isolate grid size-14 place-items-center overflow-hidden rounded-option bg-dark-2 max-mid:size-11.5",
  "[transition:color_0.2s_0.08s,scale_0.45s_cubic-bezier(0.3,1.8,0.5,1),rotate_0.45s_cubic-bezier(0.3,1.8,0.5,1)] motion-reduce:transition-none",
  "hover:scale-116 hover:-rotate-8 hover:text-ink active:text-ink motion-reduce:hover:scale-none motion-reduce:hover:rotate-none",
  "before:absolute before:inset-0 before:-z-1 before:scale-170 before:-rotate-24 before:bg-lime",
  "before:[clip-path:inset(0_100%_0_0)] before:[transition:clip-path_0.45s_cubic-bezier(0.4,0,0.2,1)] motion-reduce:before:transition-none",
  "hover:before:[clip-path:inset(0)] active:before:[clip-path:inset(0)]",
].join(" ");

type MenuProps = {
  open: boolean;
  onClose: () => void;
  buttonRef: RefObject<HTMLButtonElement | null>;
  crossRef: RefObject<SVGSVGElement | null>;
};
const isInside = (box: DOMRect, { clientX, clientY }: MouseEvent) =>
  clientX >= box.left && clientX <= box.right && clientY >= box.top && clientY <= box.bottom;
const Menu: FC<MenuProps> = ({ open, onClose, buttonRef, crossRef }) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const ringsRef = useRef<ReturnType<typeof createRings> | null>(null);
  const itemsRef = useRef<ReturnType<typeof createMenuItems> | null>(null);
  const knotRef = useRef<ReturnType<typeof createKnotColors> | null>(null);

  useGSAP(() => {
    const layers = dialogRef.current?.querySelectorAll<HTMLElement>("[data-layer]");
    if (!layers || !panelRef.current || !closeRef.current) return;
    const items = createMenuItems(panelRef.current, closeRef.current);
    itemsRef.current = items;
    ringsRef.current = createRings([...layers]);
    const { destroy } = ringsRef.current;
    return () => {
      items.stop();
      destroy();
    };
  }, []);
  useGSAP(() => {
    const dialog = dialogRef.current;
    const button = buttonRef.current;
    const rings = ringsRef.current;
    if (!open || !dialog || !button || !rings || !closeRef.current) return;
    knotRef.current ??= createKnotColors(closeRef.current, button);
    const knot = knotRef.current;
    dialog.inert = false;
    dialog.removeAttribute("data-closing");
    dialog.showModal();
    lockScroll();
    rings.open(button);
    knot.tie();
    itemsRef.current?.enter();
    closeRef.current?.focus({ preventScroll: true });
    return () => {
      knot.loosen();
      dialog.setAttribute("data-closing", "");
      dialog.close();
      dialog.inert = true;
      unlockScroll();
      button.focus({ preventScroll: true });
      itemsRef.current?.leave();
      rings.close(button, () => {
        dialog.removeAttribute("data-closing");
        knot.stop();
        itemsRef.current?.stop();
      });
    };
  }, { dependencies: [open], revertOnUpdate: true });
  const handleClick = (event: MouseEvent<HTMLDialogElement>) => {
    const target = event.target as HTMLElement;
    if (closeRef.current?.contains(target)) return;
    if (panelRef.current?.contains(target)) {
      if (target.closest("a")) onClose();
      return;
    }
    const covered = [...(panelRef.current?.querySelectorAll("a") ?? [])].find((link) => isInside(link.getBoundingClientRect(), event));
    if (covered) covered.click();
    else onClose();
  };
  const handleKey = (event: KeyboardEvent<HTMLDialogElement>) => {
    if (event.key !== "Tab") return;
    const stops = [...event.currentTarget.querySelectorAll<HTMLElement>("a, button")];
    const [edge, next] = event.shiftKey ? [stops[0], stops.at(-1)] : [stops.at(-1), stops[0]];
    if (document.activeElement !== edge) return;
    event.preventDefault();
    next?.focus();
  };
  return (
    <dialog
      ref={dialogRef}
      aria-label="Menu"
      data-surface="dark"
      onClick={handleClick}
      onKeyDown={handleKey}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClose={(event) => {
        if (!event.currentTarget.open) onClose();
      }}
      className={DIALOG}
    >
      <button
        ref={closeRef}
        type="button"
        aria-label="Zavřít menu"
        onClick={onClose}
        className={`${WORM_BUTTON} absolute top-4.5 right-side z-1 bg-dark-3 text-lime hover:bg-lime hover:text-ink max-mid:top-3.5`}
      >
        <WormMark ref={crossRef}/>
      </button>
      <div data-layer className={`${LAYER} bg-paper`}/>
      <div data-layer className={`${LAYER} bg-ink`}/>
      <div data-layer className={`${LAYER} bg-lime`}/>
      <div ref={panelRef} data-layer className={`${LAYER} ${PANEL}`}>
        <div className="mb-[clamp(8px,2vh,30px)] flex min-h-14.5 flex-none items-center max-mid:min-h-13">
          <Logo inMenu/>
        </div>
        <div className={CONTENT}>
          <nav aria-label="Menu" data-items className="max-mid:self-center">
            {MENU_LINKS.map((link) => (
              <NavLink key={link.href} href={link.href} aria-label={link.label} className={LINK}>
                {[...link.label].map((letter, index) => (
                  <span key={index} data-letter className="inline-block whitespace-pre">
                    {letter}
                  </span>
                ))}
              </NavLink>
            ))}
          </nav>
          <div data-items className={CONTACTS}>
            <SiteLink href={CONTACT_PHONE_HREF} className={CONTACT}>
              {CONTACT_PHONE}
            </SiteLink>
            <SiteLink href={`mailto:${CONTACT_EMAIL}`} className={CONTACT}>
              {CONTACT_EMAIL}
            </SiteLink>
            <div data-items className="flex gap-2.5">
              {SOCIAL_LINKS.map((link) => (
                <SiteLink key={link.icon} href={link.href} aria-label={link.label} className={SOCIAL}>
                  <Icon name={link.icon} stroke={2} className="size-6.5 group-hover/social:animate-hop motion-reduce:group-hover/social:animate-none"/>
                </SiteLink>
              ))}
            </div>
            <StudioButton href={PRICE_HREF} variant="lime" icon="calculator">
              {PRICE_LABEL}
            </StudioButton>
          </div>
        </div>
      </div>
    </dialog>
  );
};
export default Menu;