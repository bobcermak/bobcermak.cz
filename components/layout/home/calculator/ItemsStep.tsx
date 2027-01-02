import { useState, type FC } from "react";
import { blockedReason, offeredGroups, type Choice } from "@/lib/calculatorChoice";
import { formatCzk } from "@/lib/formatCzk";
import { LANG_ID, LANGS_MAX, type PriceItem } from "@/types/pricing";
import DrawnBox from "./DrawnBox";
import OptionCard from "./OptionCard";
import { HELP, LEGEND } from "./styles";

const ITEM = [
  "flex h-full min-h-19.5 items-center gap-4 rounded-button bg-fog px-4.5 py-3 text-[18px]/[1.25] font-bold max-mid:min-h-16.5",
  "has-disabled:text-mute has-disabled:border-[#b9beb1] lively:-translate-y-1 lively:scale-[1.03] lively:-rotate-[1.2deg]",
].join(" ");
const WIGGLE = "[transition:rotate_0.45s_var(--ease-jump),scale_0.45s_var(--ease-jump)] lively-in:scale-125 lively-in:-rotate-10 motion-reduce:transition-none motion-reduce:lively-in:scale-none motion-reduce:lively-in:rotate-none";
const COUNTER = [
  "grid size-11 cursor-pointer place-items-center rounded-[14px_14px_14px_0] text-[24px]/none font-bold disabled:cursor-default disabled:opacity-30",
  "[transition:background-color_0.2s,color_0.2s,scale_0.35s_var(--ease-jump),rotate_0.35s_var(--ease-jump)] motion-reduce:transition-none",
  "enabled:hover:scale-112 enabled:hover:-rotate-8 enabled:hover:bg-ink enabled:hover:text-lime motion-reduce:enabled:hover:scale-none motion-reduce:enabled:hover:rotate-none",
].join(" ");
const MORE = [
  "min-h-14.5 cursor-pointer rounded-option border-2 border-dashed border-ink px-5.5 py-2 text-left text-[18px]/[1.3] font-bold text-ink",
  "[transition:background-color_0.2s,rotate_0.4s_var(--ease-jump),scale_0.4s_var(--ease-jump)] hover:scale-[1.03] hover:-rotate-[1.4deg] hover:bg-lime",
  "motion-reduce:transition-none motion-reduce:hover:scale-none motion-reduce:hover:rotate-none",
].join(" ");

type ItemsStepProps = {
  choice: Choice;
  onItem: (id: string, checked: boolean) => void;
  onLangs: (langs: number) => void;
  onMore: (open: () => void) => void;
};
const ItemsStep: FC<ItemsStepProps> = ({ choice, onItem, onLangs, onMore }) => {
  const [designOpen, setDesignOpen] = useState(false);
  const groups = offeredGroups(choice);
  const itemRow = ({ id, label, price }: PriceItem) => {
    const reason = blockedReason(choice, id);
    const checked = !reason && choice.items.includes(id);
    const counted = id === LANG_ID && checked;
    return (
      <div key={id} data-part={`item-${id}`} className="relative">
        <OptionCard type="checkbox" name="item" value={id} checked={checked} disabled={Boolean(reason)} onPick={(next) => onItem(id, next)} className={`${ITEM} ${counted ? "pr-34.5" : ""}`}>
          <DrawnBox className={reason ? "opacity-35" : WIGGLE}/>
          <span>
            {label}
            <small className="mt-0.75 block text-[16px] font-medium">{reason || `+ ${formatCzk(price * (counted ? choice.langs : 1))} Kč`}</small>
          </span>
        </OptionCard>
        {counted && (
          <span className="absolute top-1/2 right-3 z-2 flex -translate-y-1/2 items-center gap-0.5 text-ink">
            <button type="button" aria-label="Ubrat jazyk" disabled={choice.langs < 2} onClick={() => onLangs(choice.langs - 1)} className={COUNTER}>-</button>
            <b aria-live="polite" className="min-w-5.5 text-center text-[18px] tabular-nums">{choice.langs}</b>
            <button type="button" aria-label="Přidat jazyk" disabled={choice.langs >= LANGS_MAX} onClick={() => onLangs(choice.langs + 1)} className={COUNTER}>+</button>
          </span>
        )}
      </div>
    );
  };
  return (
    <fieldset>
      <legend tabIndex={-1} data-part="items-title" className={LEGEND}>Co k tomu přidat?</legend>
      <p data-part="items-help" className={HELP}>
        {choice.need === "system" ? "Nevíte, kterou funkci chcete? Pokračujte bez ní, doladíme ji spolu." : "Nic není povinné."} Cena se počítá hned.
      </p>
      <div className="grid gap-9.5">
        {groups.map(({ name, group, items }) => {
          const folded = group === "design" && groups.length > 1 && !designOpen && !items.some(({ id }) => choice.items.includes(id));
          return (
            <div key={group} role="group" aria-label={name} data-group={group}>
              {groups.length > 1 && <p data-part={`group-${group}`} className="mb-3 text-[18px]/[1.3] font-bold text-ink">{name}</p>}
              {folded ? (
                <button type="button" data-part="more" onClick={() => onMore(() => setDesignOpen(true))} className={MORE}>Přidat i vizitky, letáky nebo logo</button>
              ) : (
                <div className="grid grid-cols-2 gap-2.5 max-[560px]:grid-cols-1">{items.map(itemRow)}</div>
              )}
            </div>
          );
        })}
      </div>
    </fieldset>
  );
};
export default ItemsStep;