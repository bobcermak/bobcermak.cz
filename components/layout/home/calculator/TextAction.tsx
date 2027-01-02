import type { FC } from "react";
import MarkedText from "@/components/buttons/MarkedText";

type TextActionProps = { part?: string; onClick: () => void; children: string };
const TextAction: FC<TextActionProps> = ({ part, onClick, children }) => (
  <button type="button" data-part={part} onClick={onClick} className="relative inline-flex min-h-11 cursor-pointer items-center text-left text-[17px]/[1.3]">
    <MarkedText>{children}</MarkedText>
  </button>
);
export default TextAction;