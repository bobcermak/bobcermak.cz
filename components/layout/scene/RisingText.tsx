import { Fragment, type FC } from "react";

const STEP_S = 0.03;
// Text whose words rise from under their line one after another
const RisingText: FC<{ text: string; start?: string }> = ({ text, start = "0s" }) =>
  text.split(" ").map((word, index) => (
    <Fragment key={index}>
      {index > 0 && " "}
      <span className="inline-block [clip-path:inset(-0.1em_-0.2em_-0.2em)]">
        <span style={{ animationDelay: `calc(${start} + ${(index * STEP_S).toFixed(2)}s)` }} className="inline-block animate-lift motion-reduce:animate-none">{word}</span>
      </span>
    </Fragment>
  ));
export default RisingText;