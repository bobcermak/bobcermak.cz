import { motionAllowed } from "./setup";

const GAP = 6;
const DARK_ERROR = "[[aria-invalid=true]~&]:stroke-error-dark";
const LIGHT_ERROR = "[[aria-invalid=true]~&]:stroke-error-line";
const outline = (width: number, height: number) => {
  const radius = Math.min(20, height / 2);
  const [start, bottom, right] = [-GAP, height + GAP, width + GAP];
  return `M${start} ${bottom + 3}Q${start - 3} ${height / 2} ${start + 1} ${radius}Q${start} ${start} ${radius} ${start}Q${width / 2} ${start - 3} ${width - radius} ${start + 1}Q${right} ${start} ${right} ${radius}Q${right + 2} ${height / 2} ${right - 1} ${height - radius}Q${right} ${bottom} ${width - radius} ${bottom}Q${width / 2} ${bottom + 3} ${start - 9} ${bottom - 1}`;
};
// A line draws itself around the focused field and runs away when the focus leaves
export const drawFieldOutline = (field: HTMLElement) => {
  const parent = field.parentElement;
  if (!parent || !motionAllowed()) return;
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("data-field-outline", "");
  const surface = field.closest<HTMLElement>("[data-surface], dialog")?.dataset.surface;
  svg.setAttribute("class", `pointer-events-none absolute z-2 overflow-visible fill-none ${surface === "lime" ? "stroke-paper" : "stroke-lime"} ${surface === "dark" ? DARK_ERROR : LIGHT_ERROR}`);
  svg.setAttribute("stroke-width", "7");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  path.setAttribute("pathLength", "1");
  path.style.strokeDasharray = "1 2";
  svg.append(path);
  parent.append(svg);
  field.setAttribute("data-drawn", "");
  const shape = () => {
    const { offsetLeft, offsetTop, offsetWidth, offsetHeight } = field;
    Object.assign(svg.style, { left: `${offsetLeft}px`, top: `${offsetTop}px`, width: `${offsetWidth}px`, height: `${offsetHeight}px` });
    path.setAttribute("d", outline(offsetWidth, offsetHeight));
  };
  shape();
  const observer = new ResizeObserver(shape);
  observer.observe(field);
  path.animate([{ strokeDashoffset: 1, opacity: 0 }, { opacity: 1, offset: 0.05 }, { strokeDashoffset: 0, opacity: 1 }], {
    duration: 620,
    easing: "cubic-bezier(.6,0,.2,1)",
    fill: "both",
  });
  field.animate([{ scale: 1 }, { scale: 0.982, offset: 0.25 }, { scale: 1.008, offset: 0.65 }, { scale: 1 }], { duration: 520, easing: "ease-out" });
  field.addEventListener(
    "blur",
    () => {
      observer.disconnect();
      field.removeAttribute("data-drawn");
      path.animate([{ strokeDashoffset: 0, opacity: 1 }, { opacity: 1, offset: 0.95 }, { strokeDashoffset: -1, opacity: 0 }], { duration: 420, easing: "cubic-bezier(.5,0,.4,1)", fill: "both" }).onfinish = () => svg.remove();
    },
    { once: true }
  );
};