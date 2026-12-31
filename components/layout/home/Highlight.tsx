import type { FC, ReactNode } from "react";

const PAINT = [
  "-mx-[0.04em] box-decoration-clone bg-[linear-gradient(var(--color-lime),var(--color-lime))] bg-position-[0_50%] bg-no-repeat px-[0.08em]",
  "bg-size-[calc(var(--drawn,1)*100%)_1.06em]",
].join(" ");
const Highlight: FC<{ children: ReactNode }> = ({ children }) => <span data-highlight className={PAINT}>{children}</span>;
export default Highlight;