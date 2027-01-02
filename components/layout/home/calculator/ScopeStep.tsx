import type { FC, ReactNode } from "react";
import StudioButton from "@/components/buttons/StudioButton";
import { adjust, baseOf, hasFunction, ownItems, switchNeed, toSelection, type Adjusted, type Choice } from "@/lib/calculatorChoice";
import { formatCzk } from "@/lib/formatCzk";
import { calculate } from "@/lib/pricing";
import { BASES, CARE, PAGES, RUSH_PERCENT, YEARLY, type CareId } from "@/types/pricing";
import OptionCard from "./OptionCard";
import Sheets, { pagesText } from "./Sheets";
import { HELP, LEGEND } from "./styles";
import TextAction from "./TextAction";

const SUBSCRIPTION_MONTHS = 24;
const PAIR = "grid grid-cols-2 gap-2.5 max-mid:grid-cols-1";
const TILE = "h-full rounded-button px-5 py-4.25 inset-ring-2 inset-ring-ink lively:-translate-y-1 lively:scale-[1.03] lively:-rotate-[1.2deg] even:lively:rotate-[1.2deg]";
const ROW = "grid! grid-cols-[minmax(0,1fr)_auto] gap-x-6 border-b-2 border-ink px-4.5 py-4 lively:scale-[1.02] lively:-rotate-[0.6deg] even:lively:rotate-[0.6deg] max-mid:gap-x-3.5 max-mid:px-3";
const NAME = "block w-fit text-[20px]/[1.25] font-bold [transition:translate_0.45s_var(--ease-jump)] lively-in:translate-x-2 motion-reduce:transition-none motion-reduce:lively-in:translate-none";
const TEXT = "mt-1 block text-[16px]/[1.4] font-normal";
const CARE_TEXT: Record<CareId, string> = {
  none: "Hosting, zálohy, aktualizace a opravy chyb. Větší úpravy podle domluvy.",
  pece: "2 hodiny úprav každý měsíc, přehled návštěvnosti a profil na Googlu.",
  obsah: "Všechno z PÉČE, 4 příspěvky na sítě a 1 aktualita na web.",
};
const czk = (value: number) => `${formatCzk(value)} Kč`.replaceAll(" ", "\u00a0");
const Struck: FC<{ children: string }> = ({ children }) => (
  <s className="relative block w-fit text-[20px]/[1.25] font-bold text-mute no-underline">
    {children}
    <svg viewBox="0 0 100 14" preserveAspectRatio="none" fill="none" aria-hidden="true" className="absolute top-[35%] -left-1 h-2.5 w-[calc(100%+8px)] stroke-mute">
      <path d="M3 9C25 6 48 4 97 5C70 7 50 9 30 11" strokeWidth={3} strokeLinecap="round"/>
    </svg>
  </s>
);

export type ScopeStepProps = {
  choice: Choice;
  wanted: number;
  discount: boolean;
  onWanted: (pages: number) => void;
  onChoice: (next: Adjusted) => void;
  onEditItems: () => void;
};
const ScopeStep: FC<ScopeStepProps> = ({ choice, wanted, discount, onWanted, onChoice, onEditItems }) => {
  const base = baseOf(choice) as "start" | "byznys";
  const { pages, payment, rush, care } = choice;
  const plan = BASES[base];
  const once = payment === "once";
  const functions = hasFunction(choice);
  const set = (part: Partial<Choice>) => onChoice(adjust({ ...choice, ...part }));
  const bigger = wanted ? { ...switchNeed(choice, choice.need, 1).choice, pages: wanted } : null;
  const priceOf = (next: Choice) => calculate(toSelection(next), { discount });
  const rushFee = base === "byznys" ? priceOf({ ...choice, rush: true, payment: "once" }).rushFee : 0;
  const difference = bigger ? priceOf(bigger).oneTime - priceOf(choice).oneTime : 0;
  const extraPages = difference > 0 ? ` a jednorázově ${wanted >= PAGES.max ? "od " : ""}${czk(difference)} za stránky navíc` : "";
  const noSubscription = functions ? "Předplatné jde jen bez funkcí systému." : rush ? "Předplatné nejde se spěchem." : "";
  const pagesNote = () => {
    if (base === "start") return `START má nejvýš ${plan.maxPages}, všechny jsou v ceně.`;
    if (pages <= PAGES.included) return `Do ${PAGES.included} stránek je všechno v ceně.`;
    return pages < PAGES.max ? `Příplatek ${czk(PAGES.fee8to11)}, stejný pro 8 až 11 stránek.` : `Příplatek od ${czk(PAGES.fee12)}, přesně podle rozsahu.`;
  };
  const choosePages = (next: number) => (next > plan.maxPages ? onWanted(next) : set({ pages: next }));
  const tile = (name: string, value: string, checked: boolean, title: string, text: ReactNode, pick: () => void, reason = "") => (
    <OptionCard type="radio" name={name} value={value} part={`${name}-${value}`} checked={checked} disabled={Boolean(reason)} onPick={pick} className={TILE}>
      {reason ? <Struck>{title}</Struck> : <b className={NAME}>{title}</b>}
      <small className={TEXT}>{reason || text}</small>
    </OptionCard>
  );
  return (
    <div className="grid gap-13">
      <fieldset className="min-w-0">
        <legend tabIndex={-1} data-part="pages-title" className={`${LEGEND} mb-6!`}>Kolik stránek?</legend>
        <Sheets base={base} pages={pages} wanted={wanted} onPages={choosePages}/>
        <p data-part="pages-text" aria-live="polite" className={`${HELP} mt-4 mb-0!`}>
          <b>{pagesText(pages)}.</b> {pagesNote()} Nevíte přesně? Odhad stačí, upřesníme to spolu.
        </p>
        {bigger && (
          <div data-part="box-offer" role="status" className="mt-4 rounded-[0_22px_22px_22px] bg-fog px-5 pt-4.5 pb-3.5">
            <p className="text-[18px]/[1.45] text-ink">
              <b>{pagesText(wanted)} už umí jen BYZNYS, {once ? `je o ${czk(difference)} dražší` : `stojí ${czk(BASES.byznys.subscription)} měsíčně${extraPages}`}.</b>{" "}
              Přidá i administraci, kde si obsah měníte sami.
            </p>
            <div className="mt-3.5 flex flex-wrap items-center gap-x-5.5 gap-y-1.5">
              <StudioButton type="button" onClick={() => onChoice({ choice: bigger })}>Přejít na BYZNYS</StudioButton>
              <TextAction onClick={() => onWanted(0)}>{`Zůstat u ${pages}`}</TextAction>
            </div>
          </div>
        )}
      </fieldset>
      {base === "byznys" && (
        <fieldset className="min-w-0">
          <legend data-part="rush-title" className={LEGEND}>Kdy to má být hotové?</legend>
          <div className={PAIR}>
            {tile("rush", "no", !rush, "V běžném termínu", "Datum si domluvíme, bez příplatku.", () => set({ rush: false }))}
            {tile("rush", "yes", rush, "Do 3 týdnů", `+ ${czk(rushFee)}, tedy ${RUSH_PERCENT} % z webu a funkcí.`, () => set({ rush: true }), once ? "" : "Spěch nejde s předplatným.")}
          </div>
          {!once && <div className="mt-1.5"><TextAction part="fix-once" onClick={() => set({ payment: "once" })}>Přejít na jednorázovou platbu</TextAction></div>}
        </fieldset>
      )}
      <fieldset className="min-w-0">
        <legend data-part="care-title" className={LEGEND}>Co po spuštění?</legend>
        <div className="border-t-2 border-ink">
          {(Object.keys(CARE) as CareId[]).map((id) => (
            <OptionCard key={id} type="radio" name="care" value={id} part={`care-${id}`} checked={care === id} onPick={() => set({ care: id })} className={ROW}>
              <b className={NAME}>{CARE[id].label}</b>
              <span className="text-right text-[19px]/[1.3] font-bold whitespace-nowrap max-mid:text-[18px]">
                {CARE[id].monthly ? <>{czk(CARE[id].monthly)}<i className="block text-[15px] font-medium not-italic">měsíčně</i></> : once ? "bez příplatku" : "v předplatném"}
              </span>
              <small className={`${TEXT} max-w-[30em] max-mid:col-span-2`}>{CARE_TEXT[id]}</small>
            </OptionCard>
          ))}
        </div>
      </fieldset>
      <fieldset className="min-w-0">
        <legend data-part="payment-title" className={LEGEND}>Jak chcete platit?</legend>
        <div className={PAIR}>
          {tile("payment", "once", once, "Jednorázově", `${czk(plan.price)} za ${plan.label} a ${czk(functions ? YEARLY.system : YEARLY.web)} ročně za správu.`, () => set({ payment: "once" }))}
          {tile(
            "payment",
            "subscription",
            !once,
            "Měsíčně",
            `${czk(plan.subscription)} za ${plan.label} i se správou. Nejméně na ${SUBSCRIPTION_MONTHS} měsíců, celkem ${czk(plan.subscription * SUBSCRIPTION_MONTHS)}, potom jen správa ${czk(YEARLY.web)} ročně. ${base === "start" ? "Doplňky" : "Doplňky a stránky navíc"} zaplatíte jednou.`,
            () => set({ payment: "subscription" }),
            noSubscription
          )}
        </div>
        <div className="mt-1.5 empty:hidden">
          {rush && !functions && <TextAction part="fix-rush" onClick={() => set({ rush: false, payment: "subscription" })}>Zrušit spěch a platit měsíčně</TextAction>}
          {functions && choice.need === "byt-videt" && !ownItems(choice).length && <TextAction part="fix-items" onClick={onEditItems}>Upravit funkce</TextAction>}
        </div>
      </fieldset>
    </div>
  );
};
export default ScopeStep;