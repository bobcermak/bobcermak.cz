import { motionAllowed } from "./setup";

const BITES = [[176, 44], [128, 18], [190, 104], [70, 14], [172, 164], [24, 60], [112, 186], [40, 150], [100, 100]];
const CHEW_MS = 85;
const parts = (panel: HTMLElement) => ({
  cookie: panel.querySelector<HTMLElement>("[data-cookie]"),
  picture: panel.querySelector<SVGSVGElement>("[data-cookie] svg"),
  bites: panel.querySelector<SVGGElement>("[data-bites]"),
});
const crumbs = (x: number, y: number) => {
  for (let i = 0; i < 9; i++) {
    const crumb = document.createElement("i");
    const size = 5 + Math.random() * 9;
    crumb.setAttribute("aria-hidden", "true");
    crumb.style.cssText = `position:fixed;z-index:97;pointer-events:none;border-radius:3px;left:${x}px;top:${y}px;width:${size}px;height:${size}px;background:${i % 3 ? "#0b0c0a" : "#c6ff1a"}`;
    document.body.append(crumb);
    const angle = Math.random() * Math.PI * 2;
    const reach = 30 + Math.random() * 70;
    crumb.animate(
      [
        { transform: "none" },
        { transform: `translate(${Math.cos(angle) * reach}px,${Math.sin(angle) * reach - 50}px) rotate(200deg)`, offset: 0.35, easing: "cubic-bezier(.5,0,.9,.5)" },
        { transform: `translate(${Math.cos(angle) * reach * 1.5}px,${window.innerHeight - y + 40}px) rotate(700deg)` },
      ],
      { duration: 900 + Math.random() * 500, easing: "cubic-bezier(.1,.7,.4,1)" }
    ).onfinish = () => crumb.remove();
  }
};
export const biteCookie = (panel: HTMLElement) => {
  const { picture, bites } = parts(panel);
  const taken = bites ? bites.childElementCount / 3 : BITES.length;
  if (!picture || !bites || taken >= BITES.length) return false;
  const [x, y] = BITES[taken];
  const big = taken === BITES.length - 1 ? 96 : 36;
  const circles = [
    [0, 0, big],
    [-big * 0.62, big * 0.55, big * 0.62],
    [big * 0.55, big * 0.62, big * 0.6],
  ];
  bites.insertAdjacentHTML("beforeend", circles.map(([dx, dy, r]) => `<circle cx="${x + dx}" cy="${y + dy}" r="${r}"/>`).join(""));
  if (!motionAllowed()) return true;
  const rect = picture.getBoundingClientRect();
  crumbs(rect.left + (rect.width * x) / 200, rect.top + (rect.height * y) / 200);
  picture.animate([{ transform: "none" }, { transform: "scale(.82) rotate(-14deg)" }, { transform: "scale(1.1) rotate(7deg)" }, { transform: "none" }], { duration: 260 });
  return true;
};
// The cookie rolls in from the right and the window unrolls out of it
export const rollIn = (panel: HTMLElement, done: () => void) => {
  const { cookie, picture } = parts(panel);
  const back = panel.querySelector<HTMLElement>("[data-back]");
  if (!motionAllowed() || !cookie || !picture || !back) {
    done();
    return () => {};
  }
  const box = panel.getBoundingClientRect();
  const spot = cookie.getBoundingClientRect();
  const origin = `${spot.left - box.left + spot.width / 2}px ${spot.top - box.top + spot.height / 2}px`;
  const full = Math.hypot(box.width, box.height) * 1.2;
  cookie.animate([{ transform: `translateX(${window.innerWidth - spot.left + spot.width}px)` }, { transform: "none" }], {
    duration: 1050,
    easing: "cubic-bezier(.3,.2,.4,1)",
    fill: "backwards",
  });
  picture.animate([{ transform: "rotate(900deg)" }, { transform: "rotate(-28deg)", offset: 0.8 }, { transform: "rotate(0deg)" }], {
    duration: 1320,
    easing: "cubic-bezier(.3,.2,.4,1)",
  });
  back.animate([{ clipPath: `circle(0px at ${origin})` }, { clipPath: `circle(${full}px at ${origin})` }], {
    duration: 620,
    delay: 900,
    easing: "cubic-bezier(.3,.9,.3,1)",
    fill: "backwards",
  });
  panel.animate([{ transform: "none" }, { transform: "rotate(-2.5deg) translateY(-14px)" }, { transform: "rotate(1.4deg)" }, { transform: "none" }], {
    duration: 620,
    delay: 930,
    easing: "ease-in-out",
  });
  panel.querySelectorAll("[data-rise]").forEach((element, index) =>
    element.animate(
      [
        { opacity: 0, transform: "translateY(26px) rotate(2deg)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: 420, delay: 1080 + index * 90, easing: "cubic-bezier(.2,1.3,.4,1)", fill: "backwards" }
    )
  );
  const timer = window.setTimeout(done, 1250);
  return () => window.clearTimeout(timer);
};
export const spinCookie = (panel: HTMLElement, open: boolean) => {
  if (!motionAllowed()) return;
  parts(panel).picture?.animate(
    [
      { transform: "none" },
      { transform: `rotate(${open ? -28 : 28}deg) scale(1.1)`, offset: 0.3 },
      { transform: `rotate(${open ? 372 : -372}deg)`, offset: 0.82 },
      { transform: `rotate(${open ? 360 : -360}deg)` },
    ],
    { duration: 720, easing: "cubic-bezier(.4,0,.3,1)" }
  );
};
export const eatCookie = (panel: HTMLElement, done: () => void) => {
  const timer = window.setInterval(() => {
    if (biteCookie(panel)) return;
    window.clearInterval(timer);
    window.setTimeout(done, 140);
  }, CHEW_MS);
};
export const throwCookie = (panel: HTMLElement, done: () => void) => {
  const { cookie, picture } = parts(panel);
  if (!cookie || !picture) return done();
  const away = cookie.getBoundingClientRect().right + 60;
  const options = { duration: 950, easing: "cubic-bezier(.5,0,.8,.6)", fill: "forwards" } as const;
  picture.animate([{ transform: "none" }, { transform: "rotate(40deg)", offset: 0.18 }, { transform: "rotate(-1100deg)" }], options);
  cookie.animate([{ transform: "none" }, { transform: "translateX(22px)", offset: 0.18 }, { transform: `translateX(${-away}px)` }], options);
  window.setTimeout(done, 420);
};