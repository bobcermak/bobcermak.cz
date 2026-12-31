type Corners = [number, number, number, number];
const EYE = 7;
const block = (x: number, y: number, size: number, [a, b, c, d]: Corners) =>
  [
    `M${x + a} ${y}H${x + size - b}a${b} ${b} 0 0 1 ${b} ${b}V${y + size - c}a${c} ${c} 0 0 1 ${-c} ${c}`,
    `H${x + d}a${d} ${d} 0 0 1 ${-d} ${-d}V${y + a}a${a} ${a} 0 0 1 ${a} ${-a}Z`,
  ].join("");
// Turns rows of a QR code into shapes: dots flow together and the three corners look like the buttons of the site
export const qrArt = (rows: string[]) => {
  const bits = rows.map((row) => parseInt(row, 16));
  const size = bits.length;
  const far = size - EYE;
  const filled = (x: number, y: number) => x >= 0 && y >= 0 && x < size && y < size && ((bits[y] >> (size - 1 - x)) & 1) === 1;
  const inEye = (x: number, y: number) => (y < EYE && (x < EYE || x >= far)) || (x < EYE && y >= far);
  const round = (first: boolean, second: boolean) => (first || second ? 0 : 0.5);
  const dots = bits.flatMap((_row, y) =>
    bits.map((_bit, x) => {
      if (!filled(x, y) || inEye(x, y)) return "";
      const [up, down, left, right] = [filled(x, y - 1), filled(x, y + 1), filled(x - 1, y), filled(x + 1, y)];
      return block(x, y, 1, [round(up, left), round(up, right), round(down, right), round(down, left)]);
    })
  );
  const eyes = [[0, 0], [far, 0], [0, far]];
  return {
    size,
    dots: dots.join(""),
    rings: eyes.map(([x, y]) => block(x, y, EYE, [2.2, 2.2, 2.2, 0.3]) + block(x + 1, y + 1, 5, [1.3, 1.3, 1.3, 0.1])).join(""),
    centres: eyes.map(([x, y]) => block(x + 2, y + 2, 3, [1, 1, 1, 0.1])).join(""),
  };
};