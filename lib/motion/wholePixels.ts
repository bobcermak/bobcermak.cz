// Rounds the widths up so every text starts on a whole pixel and its strokes stay sharp
export const fitWholePixels = (elements: HTMLElement[]) => {
  elements.forEach((element) => (element.style.width = ""));
  const widths = elements.map((element) => Math.ceil(parseFloat(getComputedStyle(element).width)));
  elements.forEach((element, index) => (element.style.width = widths[index] ? `${widths[index]}px` : ""));
};