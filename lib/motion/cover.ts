const COLORS = ["#0b0c0a", "#ffffff", "#c6ff1a"];
const DRAW_MS = 1150;
const WIPE_MS = 700;
const LATE_MS = 500;
// One winding brush stroke over the whole screen, row after row from side to side
const stroke = () => {
  const { innerWidth: w, innerHeight: h } = window;
  const rows = w > 900 ? 5 : 7;
  const thick = (h / rows) * 1.55;
  let d = `M${-thick} ${(h / rows) * 0.4}`;
  for (let i = 0; i < rows; i++) {
    const y = (h / rows) * (i + 0.5);
    const right = i % 2 === 0;
    const end = right ? w + thick : -thick;
    d += `C${w * (right ? 0.3 : 0.7)} ${y - h * 0.05} ${w * (right ? 0.7 : 0.3)} ${y + h * 0.05} ${end} ${y + (h / rows) * 0.2}`;
    if (i < rows - 1) d += `L${end} ${y + (h / rows) * 0.8}`;
  }
  return { w, h, thick, d };
};
const settled = (animations: Animation[], longest: number) =>
  Promise.race([
    Promise.all(animations.map((animation) => animation.finished)).catch(() => {}),
    new Promise((resolve) => window.setTimeout(resolve, longest + LATE_MS)),
  ]);
// Paints the screen in three colours; off() wipes the paint away again
export const paintCover = () => {
  const { w, h, thick, d } = stroke();
  const stage = document.createElement("div");
  stage.dataset.cover = "";
  stage.setAttribute("aria-hidden", "true");
  stage.style.cssText = "position:fixed;inset:0;z-index:100";
  const paths = COLORS.map(
    (color) => `<path pathLength="1" d="${d}" stroke="${color}" stroke-width="${thick}" stroke-dasharray="1 2" stroke-dashoffset="1"/>`
  ).join("");
  stage.innerHTML = `<svg viewBox="0 0 ${w} ${h}" fill="none" stroke-linecap="round" stroke-linejoin="round" style="width:100%;height:100%;max-width:none">${paths}</svg>`;
  document.body.append(stage);
  const strokes = () => [...stage.querySelectorAll("path")];
  const painting = strokes().map((path, index) =>
    path.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], {
      duration: DRAW_MS,
      delay: index * DRAW_MS * 0.2,
      easing: "cubic-bezier(.45,0,.3,1)",
      fill: "both",
    })
  );
  return {
    done: settled(painting, DRAW_MS * 1.4),
    remove: () => stage.remove(),
    off: () => {
      const wiping = strokes()
        .reverse()
        .map((path, index) =>
          path.animate([{ strokeDashoffset: 0 }, { strokeDashoffset: -1 }], {
            duration: WIPE_MS,
            delay: index * WIPE_MS * 0.15,
            easing: "cubic-bezier(.5,0,.3,1)",
            fill: "both",
          })
        );
      stage.style.pointerEvents = "none";
      return settled(wiping, WIPE_MS * 1.3).then(() => stage.remove());
    },
  };
};