import { motionAllowed } from "./setup";

type Spot = { element: HTMLElement; column: HTMLElement; left: number; top: number; width: number; height: number; checked: boolean };
export type Layout = { spots: Map<string, Spot>; heights: Map<HTMLElement, number>; sheets: number };
const SVG = "http://www.w3.org/2000/svg";
const SPRING = "cubic-bezier(.25,1.6,.4,1)";
const GLIDE = { duration: 460, easing: "cubic-bezier(.3,.9,.25,1)" };
const SHEET_GAP_MS = 60;
const unfolding = new WeakMap<HTMLElement, Animation>();
const placeIn = (element: HTMLElement, column: HTMLElement) => {
  let [left, top] = [0, 0];
  for (let node: HTMLElement | null = element; node && node !== column; node = node.offsetParent as HTMLElement | null) {
    left += node.offsetLeft;
    top += node.offsetTop;
  }
  return { left, top };
};
const isChecked = (element: HTMLElement) => element.matches("[data-on], :has([data-on])");
const sheetsOf = (root: HTMLElement) => [...root.querySelectorAll<HTMLElement>("[data-sheet]")];
const filled = (sheets: HTMLElement[]) => sheets.filter((sheet) => sheet.hasAttribute("data-in")).length;
// Notes where everything is right before the choice changes, pieces still on their way count from where they are
export const rememberLayout = (root: HTMLElement | null): Layout | null => {
  if (!root || !motionAllowed()) return null;
  const spots = new Map<string, Spot>();
  const heights = new Map<HTMLElement, number>();
  root.querySelectorAll<HTMLElement>("[data-column]").forEach((column) => {
    heights.set(column, column.offsetHeight);
    column.querySelectorAll<HTMLElement>("[data-part]").forEach((element) => {
      if (!element.offsetWidth) return;
      const { left, top } = placeIn(element, column);
      const { m41, m42 } = new DOMMatrix(getComputedStyle(element).transform);
      const { offsetWidth: width, offsetHeight: height } = element;
      spots.set(element.dataset.part!, { element, column, left: left + m41, top: top + m42, width, height, checked: isChecked(element) });
    });
  });
  return { spots, heights, sheets: filled(sheetsOf(root)) };
};
// What has just left the page goes away as it was, laid over its old place
const leave = (key: string, { element, column, left, top, width, height }: Spot, layers: Map<HTMLElement, HTMLElement>) => {
  let layer = layers.get(column);
  if (!layer) {
    layer = document.createElement("div");
    layer.className = "pointer-events-none absolute inset-0 z-3";
    layer.inert = true;
    layer.setAttribute("aria-hidden", "true");
    column.append(layer);
    layers.set(column, layer);
  }
  const ghost = element.isConnected ? (element.cloneNode(true) as HTMLElement) : element;
  ghost.removeAttribute("data-part");
  [ghost, ...ghost.querySelectorAll("[name], [id], [role]")].forEach((node) => ["name", "id", "role"].forEach((name) => node.removeAttribute(name)));
  Object.assign(ghost.style, { position: "absolute", margin: "0", left: `${left}px`, top: `${top}px`, width: `${width}px`, height: `${height}px` });
  layer.append(ghost);
  const away = key.startsWith("row") ? "translateX(70px) rotate(4deg)" : "translateY(14px) rotate(-4deg) scale(.82)";
  return ghost.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: away }], { duration: 340, easing: "cubic-bezier(.5,0,.6,1)", fill: "forwards" });
};
const enter = (key: string, element: HTMLElement, index: number) => {
  if (key.startsWith("box"))
    return element.animate(
      [
        { clipPath: "inset(0 0 100% 0)", transform: "translateY(-24px) rotate(-3deg) scale(.94)" },
        { clipPath: "inset(-20px)", transform: "none" },
      ],
      { duration: 620, easing: SPRING }
    );
  const from = key.startsWith("row") ? "translateX(60px) rotate(4deg)" : `translateY(26px) rotate(${index % 2 ? -7 : 7}deg) scale(.7)`;
  return element.animate([{ opacity: 0, transform: from }, { opacity: 1, transform: "none" }], { duration: 480, delay: Math.min(index, 8) * 40, easing: SPRING, fill: "backwards" });
};
// Short lines fly out around the option that has just been chosen
export const burst = (root: HTMLElement, element: HTMLElement) => {
  const [box, frame] = [element.getBoundingClientRect(), root.getBoundingClientRect()];
  const { width: w, height: h } = box;
  const rays = [[0, 0, -26, -22], [w * 0.3, 0, -6, -30], [w * 0.7, 0, 8, -28], [w, 0, 28, -20], [w, h / 2, 34, 2], [w, h, 26, 22], [w * 0.65, h, 6, 30], [w * 0.3, h, -8, 28], [0, h, -28, 20], [0, h / 2, -34, -2]];
  const svg = document.createElementNS(SVG, "svg");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("class", "pointer-events-none absolute z-4 max-w-none overflow-visible fill-none");
  Object.assign(svg.style, { left: `${box.left - frame.left}px`, top: `${box.top - frame.top}px`, width: `${w}px`, height: `${h}px` });
  const runs = rays.map(([x, y, a, b], index) => {
    const path = document.createElementNS(SVG, "path");
    path.setAttribute("pathLength", "1");
    path.setAttribute("d", `M${x + a * 0.25} ${y + b * 0.25}q${a * 0.5 + b * 0.15} ${b * 0.5 - a * 0.15} ${a} ${b}`);
    path.setAttribute("class", index % 2 ? "stroke-ink" : "stroke-lime");
    path.setAttribute("stroke-width", index % 2 ? "4" : "8");
    path.setAttribute("stroke-linecap", "round");
    path.style.strokeDasharray = "1 2";
    svg.append(path);
    return path;
  });
  root.append(svg);
  const played = runs.map((path, index) =>
    path.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0, offset: 0.5 }, { strokeDashoffset: -1.1 }], { duration: 620, delay: index * 14, easing: "ease-out", fill: "both" })
  );
  played.at(-1)!.onfinish = () => svg.remove();
};
const pourSheets = (root: HTMLElement, before: number) => {
  const sheets = sheetsOf(root);
  const now = filled(sheets);
  if (!sheets.length || !before || now === before) return;
  const more = now > before;
  const changed = sheets.slice(Math.min(now, before), Math.max(now, before));
  changed.forEach((sheet, index) => {
    const delay = (more ? index : changed.length - 1 - index) * SHEET_GAP_MS;
    const sizes = more ? ["100% 0%", "100% 100%"] : ["100% 100%", "100% 0%"];
    sheet.animate(sizes.map((backgroundSize) => ({ backgroundSize })), { duration: 300, delay, easing: "ease-out", fill: "backwards" });
    sheet.animate([{ transform: "none" }, { transform: `translateY(${more ? -22 : 10}px) rotate(${index % 2 ? 9 : -9}deg)` }, { transform: "none" }], { duration: 480, delay, easing: SPRING });
  });
  window.setTimeout(() => sheets[now - 1]?.isConnected && burst(root, sheets[now - 1]), changed.length * SHEET_GAP_MS);
};
// Nothing jumps: what stays slides to its new place, what came springs in and the columns change their height smoothly
export const playLayout = (root: HTMLElement, before: Layout) => {
  const parts = [...root.querySelectorAll<HTMLElement>("[data-part]")].filter((element) => element.offsetWidth && !element.closest("[inert][aria-hidden]"));
  const now = new Set(parts.map((element) => element.dataset.part!));
  const layers = new Map<HTMLElement, HTMLElement>();
  const leaving = [...before.spots].filter(([key]) => !now.has(key)).map(([key, spot]) => leave(key, spot, layers));
  Promise.allSettled(leaving.map(({ finished }) => finished)).then(() => layers.forEach((layer) => layer.remove()));
  let arrived = 0;
  parts.forEach((element) => {
    const key = element.dataset.part!;
    const was = before.spots.get(key);
    if (!was) return void enter(key, element, arrived++);
    const { left, top } = placeIn(element, element.closest<HTMLElement>("[data-column]")!);
    const [x, y] = [was.left - left, was.top - top];
    if (Math.abs(x) > 1 || Math.abs(y) > 1) element.animate([{ transform: `translate(${x}px,${y}px)` }, { transform: "none" }], GLIDE);
    if (!was.checked && isChecked(element)) burst(root, element);
  });
  before.heights.forEach((from, column) => {
    unfolding.get(column)?.cancel();
    const to = column.offsetHeight;
    if (Math.abs(to - from) > 1) unfolding.set(column, column.animate([{ height: `${from}px` }, { height: `${to}px` }], GLIDE));
  });
  pourSheets(root, before.sheets);
};
// Everything in the new step jumps out from the side the visitor is heading to
const popIn = (elements: Element[], direction: number) =>
  elements.forEach((element, index) =>
    element.animate(
      [
        { opacity: 0, transform: `translate(${direction * 70}px,${40 - (index % 3) * 30}px) rotate(${(index % 2 ? -1 : 1) * (8 + (index % 3) * 7)}deg) scale(.5)` },
        { opacity: 1, transform: "none" },
      ],
      { duration: 520, delay: Math.min(index, 16) * 34, easing: "cubic-bezier(.25,1.5,.4,1)", fill: "backwards" }
    )
  );
// A brush scribbles over the form and the next step jumps out from under it, with reduced motion the step only changes
export const paintStep = (root: HTMLElement, form: HTMLElement, direction: 1 | -1, change: () => void, onDone: () => void) => {
  if (!motionAllowed()) {
    change();
    return onDone();
  }
  const [box, frame] = [form.getBoundingClientRect(), root.getBoundingClientRect()];
  const width = box.width + 40;
  const skipped = Math.max(0, -box.top - 60);
  const height = Math.min(box.height - skipped, window.innerHeight * 1.1) + 30;
  const rows = Math.max(4, Math.round(height / 120));
  const row = height / rows;
  const svg = document.createElementNS(SVG, "svg");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
  svg.setAttribute("class", "pointer-events-none absolute z-4 max-w-none overflow-visible fill-none");
  Object.assign(svg.style, { left: `${box.left - frame.left - 20}px`, top: `${box.top - frame.top - 15 + skipped}px`, width: `${width}px`, height: `${height}px` });
  const edge = Math.max(0, row * 0.72 - 40);
  let line = `M${direction > 0 ? edge : width - edge} ${row * 0.4}`;
  for (let index = 0; index < rows; index += 1) {
    const side = (index % 2 === 0) === direction > 0 ? width - edge : edge;
    line += `L${side} ${row * (index + 0.45)}L${side} ${row * (index + 0.9)}`;
  }
  const [under, over] = ["stroke-ink", "stroke-lime"].map((stroke) => {
    const path = document.createElementNS(SVG, "path");
    path.setAttribute("pathLength", "1");
    path.setAttribute("d", line);
    path.setAttribute("class", stroke);
    path.setAttribute("stroke-width", String(row * 1.45));
    path.setAttribute("stroke-linecap", "round");
    path.setAttribute("stroke-linejoin", "round");
    path.style.strokeDasharray = "1 2";
    path.style.strokeDashoffset = "1";
    svg.append(path);
    return path;
  });
  root.append(svg);
  const draw = (path: SVGPathElement, from: number, to: number, duration: number, delay: number) =>
    path.animate([{ strokeDashoffset: from }, { strokeDashoffset: to }], { duration, delay, easing: "cubic-bezier(.45,0,.35,1)", fill: "both" });
  form.querySelectorAll("[data-step] [data-part]").forEach((element, index) =>
    element.animate([{ transform: "none" }, { transform: `translateX(${-direction * 50}px) rotate(${index % 2 ? -7 : 7}deg)` }], { duration: 330, easing: "ease-in", fill: "forwards" })
  );
  draw(under, 1, 0, 360, 0);
  draw(over, 1, 0, 400, 80).onfinish = () => {
    change();
    popIn([...form.querySelectorAll("[data-step] [data-part]")], direction);
    popIn([...root.querySelectorAll("[data-actions] > *")], direction);
    draw(over, 0, -1, 380, 20);
    draw(under, 0, -1, 400, 70).onfinish = () => svg.remove();
    onDone();
  };
};
export const hopPrice = (element: Element | null, up: boolean) => {
  if (!element || !motionAllowed()) return;
  element.animate(
    [{ scale: "1", rotate: "0deg" }, { scale: "1.12", rotate: up ? "-4deg" : "4deg" }, { scale: ".96", rotate: "1deg" }, { scale: "1", rotate: "0deg" }],
    { duration: 560, easing: "ease-out" }
  );
};