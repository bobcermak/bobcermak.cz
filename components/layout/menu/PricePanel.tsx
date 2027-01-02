"use client";

import { useRef, useState, type FC, type MouseEvent, type RefObject } from "react";
import { useGSAP } from "@gsap/react";
import StudioButton from "@/components/buttons/StudioButton";
import PriceNumber from "@/components/layout/home/calculator/PriceNumber";
import { spokenPrice } from "@/components/layout/home/calculator/PriceBox";
import Icon from "@/components/icons/Icon";
import { optionOf, quoteOf, switchNeed } from "@/lib/calculatorChoice";
import { setDraft, useDiscountCode, useDraft } from "@/lib/calculatorStore";
import { lockScroll, unlockScroll } from "@/lib/lenis";
import { createMenuItems } from "@/lib/motion/menuItems";
import { createRings } from "@/lib/motion/rings";
import { motionAllowed } from "@/lib/motion/setup";
import { needFrom } from "@/lib/needs";
import { priceView } from "@/lib/priceView";
import { trapFocus } from "@/lib/trapFocus";
import { NEEDS, type NeedId } from "@/types/needs";
import { PRICE_HREF } from "@/types/navigation";

const DIALOG = [
  "fixed inset-0 z-95 m-0 size-full max-h-none max-w-none overflow-hidden overscroll-contain border-0 bg-transparent p-0",
  "font-text tracking-normal text-paper backdrop:bg-transparent data-closing:pointer-events-none data-closing:block",
].join(" ");
const LAYER = "absolute inset-y-0 right-0 w-[min(480px,100%)] contain-layout contain-paint";
const PANEL = "flex h-svh flex-col overflow-y-auto bg-ink px-[clamp(18px,5vw,40px)] pt-4.5 pb-6 [scrollbar-width:none] max-mid:pt-3.5";
const CLOSE = [
  "grid size-14.5 flex-none cursor-pointer place-items-center rounded-button bg-dark-3 text-lime max-mid:size-13",
  "[transition:background-color_0.2s,color_0.2s,border-radius_0.4s_var(--ease-studio)] hover:rounded-button-hover hover:bg-lime hover:text-ink motion-reduce:transition-none",
].join(" ");
const OPTION = [
  "relative flex min-h-[clamp(44px,6.1vh,56px)] cursor-pointer items-center justify-between gap-3 rounded-option bg-dark-1 px-5 text-[18px]/[1.2] font-bold select-none max-mid:text-[17px]",
  "[transition:background-color_0.2s,color_0.2s,translate_0.35s_var(--ease-jump)] motion-reduce:transition-none",
  "has-checked:cursor-default has-checked:bg-lime has-checked:text-ink lively:-translate-x-1.5 lively:bg-paper lively:text-ink motion-reduce:lively:translate-none",
  "has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-3 has-[:focus-visible]:outline-paper",
].join(" ");

const PanelChoice: FC = () => {
  const [notice, setNotice] = useState("");
  const { choice } = useDraft();
  const discount = useDiscountCode();
  const view = priceView(choice, quoteOf(choice, Boolean(discount)));
  const pick = (need: NeedId) => {
    const { choice: next, notice: told } = switchNeed(choice, need);
    setNotice(told?.text ?? "");
    setDraft({ choice: next, step: "need" });
  };
  return (
    <>
      <fieldset className="my-[clamp(12px,2.4vh,26px)] grid gap-[clamp(6px,1vh,10px)]">
        <legend className="sr-only">Co potřebujete?</legend>
        {NEEDS.map((need) => (
          <label key={need.id} data-rise className={OPTION}>
            <input type="radio" name="panel-need" value={need.id} checked={choice.need === need.id} onChange={() => pick(need.id)} className="absolute inset-0 m-0 size-full cursor-[inherit] opacity-0"/>
            <span>{need.name}</span>
            <span className="whitespace-nowrap">{needFrom(need)}</span>
          </label>
        ))}
      </fieldset>
      <div data-rise className="mt-auto">
        <p role="status" className="sr-only">{notice} {spokenPrice(view)}</p>
        <p aria-hidden="true" className="text-[17px]/[1.4] text-on-dark">{optionOf(choice).name}, {view.lead.toLowerCase()}</p>
        {view.amount !== null && (
          <p data-amount aria-hidden="true" className="my-1.5 w-max origin-[0_60%] font-heading text-[clamp(34px,9.6vw,50px)]/[1] font-semibold tracking-heading whitespace-nowrap text-paper">
            {view.from && "od "}<PriceNumber value={view.amount}/> Kč
          </p>
        )}
        <p aria-hidden="true" className="text-[17px]/[1.4] text-on-dark">{view.totals.length ? `${view.totals[0].label} ${view.totals[0].value}` : view.note}</p>
        {notice && <p aria-hidden="true" className="mt-2 text-[16px]/[1.4] font-semibold text-lime">{notice}</p>}
        <div className="mt-5"><StudioButton href={PRICE_HREF} variant="lime">Pokračovat v kalkulačce</StudioButton></div>
      </div>
    </>
  );
};
type PricePanelProps = { open: boolean; originRef: RefObject<HTMLElement | null>; menuCopyRef: RefObject<HTMLElement | null>; onClose: () => void };
// Quick calculator that grows from the pressed button, its choice is the one of the calculator on the home page
const PricePanel: FC<PricePanelProps> = ({ open, originRef, menuCopyRef, onClose }) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const ringsRef = useRef<ReturnType<typeof createRings> | null>(null);
  const [used, setUsed] = useState(false);
  if (open && !used) setUsed(true);

  useGSAP(() => {
    ringsRef.current = createRings([...dialogRef.current!.querySelectorAll<HTMLElement>("[data-layer]")]);
    return ringsRef.current.destroy;
  }, []);
  useGSAP(() => {
    const [dialog, panel, origin, rings] = [dialogRef.current, panelRef.current, originRef.current, ringsRef.current];
    if (!open || !dialog || !panel || !origin || !rings) return;
    const copy = menuCopyRef.current;
    menuCopyRef.current = null;
    dialog.inert = false;
    dialog.removeAttribute("data-closing");
    dialog.showModal();
    lockScroll();
    if (!copy || !motionAllowed()) rings.open(origin);
    else {
      const layers = [...copy.children] as HTMLElement[];
      dialog.querySelectorAll<HTMLElement>("[data-layer]").forEach((layer) => (layer.style.clipPath = "none"));
      dialog.append(copy);
      createMenuItems(layers.at(-1)!, origin).leave();
      createRings(layers).close(origin, () => copy.remove());
    }
    if (motionAllowed()) {
      panel.querySelectorAll("[data-rise]").forEach((item, index) =>
        item.animate([{ opacity: 0, transform: "translateY(30px)" }, { opacity: 1, transform: "none" }], { duration: 450, delay: 360 + index * 45, easing: "ease-out", fill: "backwards" })
      );
    }
    closeRef.current?.focus({ preventScroll: true });
    return () => {
      copy?.remove();
      dialog.setAttribute("data-closing", "");
      dialog.close();
      dialog.inert = true;
      unlockScroll();
      origin.focus({ preventScroll: true });
      rings.close(origin, () => dialog.removeAttribute("data-closing"));
    };
  }, { dependencies: [open], revertOnUpdate: true });
  const handleClick = (event: MouseEvent<HTMLDialogElement>) => {
    const target = event.target as HTMLElement;
    if (!panelRef.current?.contains(target) || target.closest("a")) onClose();
  };
  return (
    <dialog
      ref={dialogRef}
      aria-label="Rychlá kalkulačka"
      data-surface="dark"
      onClick={handleClick}
      onKeyDown={(event) => trapFocus(event, "a, button, input:checked")}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClose={(event) => {
        if (!event.currentTarget.open) onClose();
      }}
      className={DIALOG}
    >
      <div data-layer className={`${LAYER} bg-paper`}/>
      <div data-layer className={`${LAYER} bg-ink`}/>
      <div data-layer className={`${LAYER} bg-lime`}/>
      <div ref={panelRef} data-layer data-lenis-prevent className={`${LAYER} ${PANEL}`}>
        <div className="flex items-center justify-between gap-4">
          <h2 data-rise className="font-heading text-[clamp(23px,7vw,30px)]/[1.05] font-semibold tracking-heading text-paper">Co potřebujete?</h2>
          <button ref={closeRef} type="button" aria-label="Zavřít rychlou kalkulačku" onClick={onClose} className={CLOSE}><Icon name="no" className="size-6.5"/></button>
        </div>
        {used && <PanelChoice/>}
      </div>
    </dialog>
  );
};
export default PricePanel;