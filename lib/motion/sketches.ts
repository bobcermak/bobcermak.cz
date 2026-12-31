import type { gsap } from "./setup";

type Pick = (key: string) => Element | null;
export type Sketch = { name: string; paint: string; ink: string; play: (timeline: gsap.core.Timeline, part: Pick) => void };
const INK = "#0b0c0a";
const CLEAR = "rgba(11,12,10,0)";
const line = (key: string, path: string) => `<path data-part="${key}" pathLength="1" d="${path}"/>`;
const group = (key: string, content: string) => `<g data-part="${key}">${content}</g>`;
const pulse = (key: string, x: number, y: number) =>
  `<circle data-part="${key}" cx="${x}" cy="${y}" r="13" fill="#fff" stroke="${INK}" stroke-width="7" opacity="0"/>`;
const redraw = (timeline: gsap.core.Timeline, parts: gsap.TweenTarget, vars: gsap.TweenVars, at: number) =>
  timeline.fromTo(parts, { strokeDashoffset: 1 }, { strokeDashoffset: 0, immediateRender: false, ...vars }, at);
export const SKETCHES: Sketch[] = [
  {
    name: "Web",
    paint: "M330 250C410 190 500 210 520 250C500 300 400 280 360 320",
    ink: [
      line("frame", "M40 40H560V420H40ZM40 100H560"), line("dot1", "M72 70H72.1"), line("dot2", "M102 70H102.1"), line("dot3", "M132 70H132.1"),
      line("text1", "M84 164H320"), line("text2", "M84 208H262"), line("button", "M84 268H224V326H84Z"), line("picture", "M366 160H516V326H366Z"),
      line("chart", "M366 292L418 236L454 278L482 250L516 288"), line("mouse", "M200 300L262 358L232 362L222 390Z"),
    ].join(""),
    play: (timeline, part) => {
      timeline.to(part("mouse"), { x: 212, y: -108, duration: 0.6, ease: "power2.inOut" }, 0);
      redraw(timeline, part("chart"), { duration: 0.8, ease: "power1.inOut" }, 0.55);
      timeline
        .to(part("picture"), { scale: 1.06, transformOrigin: "50% 50%", duration: 0.25, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0.5)
        .to(part("mouse"), { x: 0, y: 0, duration: 0.55, ease: "power2.inOut" }, 1.35)
        .to(part("mouse"), { scale: 0.78, transformOrigin: "0 0", duration: 0.12, yoyo: true, repeat: 1 }, 1.92)
        .to(part("button"), { fill: INK, duration: 0.12 }, 2)
        .to(part("button"), { scale: 0.92, transformOrigin: "50% 50%", duration: 0.13, yoyo: true, repeat: 1 }, 1.98)
        .to(part("button"), { fill: CLEAR, duration: 0.4 }, 2.4);
      redraw(timeline, [part("text1"), part("text2")], { duration: 0.5, stagger: 0.14, ease: "power2.out" }, 2.1);
      timeline.to([part("dot1"), part("dot2"), part("dot3")], { y: -9, duration: 0.15, yoyo: true, repeat: 1, stagger: 0.07, ease: "sine.out" }, 2.1);
    },
  },
  {
    name: "Systém",
    paint: "M190 250C260 170 350 190 400 220C330 250 260 260 230 290",
    ink: [
      line("left", "M228 230H156"), line("right", "M372 230H444"), line("top", "M300 168V112"), line("bottom", "M300 292V348"),
      pulse("pulse1", 156, 230), pulse("pulse3", 300, 112), pulse("pulse2", 372, 230), pulse("pulse4", 300, 292),
      group("center", line("box", "M228 168H372V292H228Z") + line("check", "M262 232L290 260L342 202")),
      group("person", line("head", "M94 176A28 28 0 1 0 94.1 176") + line("body", "M44 292C48 246 140 246 144 292")),
      group("window", line("window1", "M444 184H564V276H444ZM444 214H564")),
      group("mail", line("envelope", "M236 24H364V112H236Z") + line("flap", "M236 28L300 76L364 28")),
      group("report", line("sheet", "M228 348H372V440H228Z") + line("bar1", "M258 416V394") + line("bar2", "M286 416V374") + line("bar3", "M314 416V386") + line("bar4", "M342 416V368")),
    ].join(""),
    play: (timeline, part) => {
      const send = (key: string, way: gsap.TweenVars, at: number) =>
        timeline
          .set(part(key), { opacity: 1 }, at)
          .to(part(key), { ...way, duration: 0.42, ease: "power1.in" }, at)
          .set(part(key), { opacity: 0, x: 0, y: 0 }, at + 0.42);
      timeline
        .to(part("person"), { y: -12, duration: 0.16, yoyo: true, repeat: 1, ease: "sine.out" }, 0)
        .to(part("flap"), { scaleY: -0.45, transformOrigin: "50% 0", duration: 0.24, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0.05);
      send("pulse1", { x: 84 }, 0.25);
      send("pulse3", { y: 68 }, 0.35);
      timeline
        .to(part("center"), { scale: 1.1, rotation: -3, svgOrigin: "300 230", duration: 0.18, ease: "power2.out" }, 0.72)
        .to(part("center"), { scale: 1, rotation: 0, svgOrigin: "300 230", duration: 0.6, ease: "elastic.out(1,.45)" }, 0.9);
      redraw(timeline, part("check"), { duration: 0.4, ease: "power2.out" }, 0.78);
      send("pulse2", { x: 72 }, 1.25);
      send("pulse4", { y: 56 }, 1.35);
      timeline
        .to(part("window"), { x: 14, rotation: 3, transformOrigin: "0 50%", duration: 0.16, ease: "power2.out" }, 1.66)
        .to(part("window"), { x: 0, rotation: 0, duration: 0.6, ease: "elastic.out(1,.4)" }, 1.82);
      ["bar1", "bar2", "bar3", "bar4"].forEach((key, index) => redraw(timeline, part(key), { duration: 0.45, ease: "back.out(1.6)" }, 1.78 + index * 0.09));
    },
  },
  {
    name: "AI",
    paint: "M110 300C160 160 300 130 420 200C500 250 480 340 380 350",
    ink: [
      group(
        "bubble",
        line("outline", "M70 60H470A26 26 0 0 1 496 86V286A26 26 0 0 1 470 312H250L170 390V312H70A26 26 0 0 1 44 286V86A26 26 0 0 1 70 60Z") +
          line("text1", "M120 130H330") + line("text2", "M120 180H420") + line("text3", "M120 230H270")
      ),
      line("star", "M500 340L516 384L560 400L516 416L500 460L484 416L440 400L484 384Z"),
    ].join(""),
    play: (timeline, part) => {
      const texts = [part("text1"), part("text2"), part("text3")];
      timeline
        .to(part("star"), { rotation: 180, scale: 1.34, svgOrigin: "500 400", duration: 0.5, ease: "power2.in" }, 0)
        .to(part("star"), { rotation: 360, scale: 1, svgOrigin: "500 400", duration: 0.8, ease: "back.out(2)" }, 0.5)
        .set(part("star"), { rotation: 0 }, 2.7)
        .to(part("bubble"), { rotation: -2.4, scale: 1.02, svgOrigin: "170 390", duration: 0.2, ease: "power2.out" }, 0.4)
        .to(part("bubble"), { rotation: 0, scale: 1, svgOrigin: "170 390", duration: 0.7, ease: "elastic.out(1,.45)" }, 0.6)
        .to(texts, { strokeDashoffset: -1, duration: 0.28, stagger: 0.05, ease: "power1.in" }, 0.1);
      redraw(timeline, texts, { duration: 0.55, stagger: 0.42, ease: "steps(9)" }, 0.75);
    },
  },
  {
    name: "Aplikace",
    paint: "M130 330C220 250 380 220 480 130",
    ink: [
      group(
        "phone",
        line("body", "M130 30H300V430H130ZM194 394H236") + line("text1", "M160 88H270") + line("text2", "M160 126H230") +
          line("box", "M160 172H270V244H160Z") + line("text3", "M160 288H270") + line("text4", "M160 326H240")
      ),
      group(
        "ringing",
        line("body2", "M344 92H484V430H344ZM394 398H434") +
          group("bell", line("shell", "M376 232C376 190 452 190 452 232V276L468 298H360L376 276Z") + line("clapper", "M404 320H424"))
      ),
    ].join(""),
    play: (timeline, part) => {
      timeline
        .to(part("ringing"), { keyframes: { rotation: [0, 5, -5, 4.4, -4, 3, -2, 0] }, svgOrigin: "414 430", duration: 0.95, ease: "none" }, 0)
        .to(part("bell"), { keyframes: { rotation: [0, -17, 17, -14, 12, -8, 4, 0] }, svgOrigin: "414 196", duration: 1.15, ease: "none" }, 0.05)
        .to(part("clapper"), { keyframes: { x: [0, 13, -13, 11, -9, 5, 0] }, duration: 1.15, ease: "none" }, 0.05)
        .to(part("phone"), { y: -14, rotation: -2, svgOrigin: "215 430", duration: 0.2, ease: "power2.out" }, 0.95)
        .to(part("phone"), { y: 0, rotation: 0, svgOrigin: "215 430", duration: 0.7, ease: "elastic.out(1,.45)" }, 1.15)
        .to(part("box"), { fill: INK, duration: 0.14 }, 1.05)
        .to(part("box"), { fill: CLEAR, duration: 0.5 }, 1.75);
      redraw(timeline, ["text1", "text2", "text3", "text4"].map(part), { duration: 0.42, stagger: 0.13, ease: "power2.out" }, 1.05);
    },
  },
];