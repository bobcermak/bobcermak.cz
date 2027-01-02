import type { ChangeEvent, FC, PointerEvent, ReactNode } from "react";
import Scribble from "./Scribble";
import { BLOCKED, CARD, INPUT } from "./styles";

type OptionCardProps = {
  type: "radio" | "checkbox";
  name: string;
  value: string;
  checked: boolean;
  disabled?: boolean;
  part?: string;
  className: string;
  onPick: (checked: boolean) => void;
  children: ReactNode;
};
// One option of the calculator, an option that was just switched off stays calm until the cursor leaves it
const OptionCard: FC<OptionCardProps> = ({ type, name, value, checked, disabled, part, className, onPick, children }) => {
  const change = ({ currentTarget }: ChangeEvent<HTMLInputElement>) => {
    currentTarget.parentElement!.toggleAttribute("data-calm", !currentTarget.checked);
    onPick(currentTarget.checked);
  };
  const wake = ({ currentTarget }: PointerEvent<HTMLLabelElement>) => currentTarget.removeAttribute("data-calm");
  return (
    <label data-part={part} data-on={checked || undefined} onPointerLeave={wake} className={`${CARD} ${BLOCKED} ${className}`}>
      <input type={type} name={name} value={value} checked={checked} disabled={disabled} onChange={change} className={INPUT}/>
      {!disabled && <Scribble/>}
      {children}
    </label>
  );
};
export default OptionCard;