"use client";

import { Fragment, type ComponentPropsWithoutRef, type CSSProperties, type FC } from "react";
import { hopLetter } from "@/lib/motion/letterHop";
import PaintedWord from "./PaintedWord";

export type HeadlinePart = { text: string; paintWidth?: number };
type HeadlineProps = Omit<ComponentPropsWithoutRef<"h1">, "children"> & { lines: HeadlinePart[][] };
const lettersIn = (parts: HeadlinePart[]) => parts.map(({ text }) => text.replaceAll(" ", "")).join("").length;
// Headline whose letters jump up one after another and answer the mouse and the finger
const Headline: FC<HeadlineProps> = ({ lines, ...rest }) => {
  const parts = lines.flat();
  const letterStyle = (part: HeadlinePart, index: number) => {
    const order = lettersIn(parts.slice(0, parts.indexOf(part))) + index;
    return { animationDelay: `calc(var(--scene) * 0.22 + ${(order * 0.022).toFixed(3)}s)`, "--tilt": `${order % 2 ? 9 : -9}deg` } as CSSProperties;
  };
  const write = (part: HeadlinePart) =>
    part.text.split(" ").map((word, wordIndex, words) => (
      <Fragment key={wordIndex}>
        {wordIndex > 0 && " "}
        <span className="inline-block whitespace-nowrap">
          {[...word].map((letter, index) => (
            <span
              key={index}
              data-letter
              style={letterStyle(part, words.slice(0, wordIndex).join("").length + index)}
              className="inline-block animate-letter motion-reduce:animate-none"
            >
              {letter}
            </span>
          ))}
        </span>
      </Fragment>
    ));
  return (
    <h1
      {...rest}
      aria-label={lines.map((line) => line.map(({ text }) => text).join(" ")).join(" ")}
      onPointerOver={(event) => event.pointerType === "mouse" && hopLetter(event.target)}
      onPointerDown={(event) => event.pointerType !== "mouse" && hopLetter(event.target)}
    >
      {lines.map((line, lineIndex) => (
        <span key={lineIndex} aria-hidden="true" className="block">
          {line.map((part, index) => (
            <Fragment key={index}>
              {index > 0 && " "}
              {part.paintWidth ? (
                <PaintedWord width={part.paintWidth} order={parts.filter(({ paintWidth }) => paintWidth).indexOf(part)}>{write(part)}</PaintedWord>
              ) : (
                write(part)
              )}
            </Fragment>
          ))}
          {" "}
        </span>
      ))}
    </h1>
  );
};
export default Headline;