export type Rgb = [number, number, number];

const PAPER: Rgb = [255, 255, 255];
const OPAQUE = 0.6;
const parsed = new Map<string, Rgb | null>();
const parse = (color: string): Rgb | null => {
  const [a, b, c, alpha = 1] = (color.match(/-?[\d.]+(e-?\d+)?/g) ?? []).map(Number);
  if (a === undefined || alpha <= OPAQUE) return null;
  if (color.startsWith("rgb")) return [a, b, c];
  if (color.startsWith("color(srgb")) return [a * 255, b * 255, c * 255];
  if (/^okl(ab|ch)/.test(color)) return [a * 255, a * 255, a * 255];
  return null;
};
// Colour that is really painted behind the element, taken from its nearest opaque ancestor
export const backgroundOf = (start: Element | null, known?: Map<Element, Rgb>): Rgb => {
  const passed: Element[] = [];
  let found: Rgb = PAPER;
  for (let element = start; element; element = element.parentElement) {
    const ready = known?.get(element);
    if (ready) {
      found = ready;
      break;
    }
    passed.push(element);
    const color = getComputedStyle(element).backgroundColor;
    if (!parsed.has(color)) parsed.set(color, parse(color));
    const own = parsed.get(color);
    if (own) {
      found = own;
      break;
    }
  }
  passed.forEach((element) => known?.set(element, found));
  return found;
};
const linear = (channel: number) => {
  const value = channel / 255;
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
};
export const isDark = ([red, green, blue]: Rgb) => 0.2126 * linear(red) + 0.7152 * linear(green) + 0.0722 * linear(blue) < 0.18;
export const isLime = ([red, green, blue]: Rgb) => red > 140 && green > 200 && blue < 140;