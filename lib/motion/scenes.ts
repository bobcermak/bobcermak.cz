import { countTo } from "./countTo";
import { gsap, MOTION_OK, ScrollTrigger } from "./setup";

type Scene = (section: HTMLElement) => void | (() => void);
const WAVE_RISE = 118;
const STEPS_SHARE = { first: 0.07, next: 0.17 };
const scrub = (target: gsap.TweenTarget, from: gsap.TweenVars, to: gsap.TweenVars, scrollTrigger: ScrollTrigger.Vars) =>
  gsap.fromTo(target, from, { ...to, ease: "none", scrollTrigger: { scrub: 0.4, ...scrollTrigger } });
const drawnByScroll = (path: Element | null, trigger: Element, start: string, end: string) =>
  path && scrub(path, { strokeDasharray: "1 2", strokeDashoffset: 1 }, { strokeDashoffset: 0 }, { trigger, start, end });
const paintHighlight = (section: Element) => {
  const word = section.querySelector("[data-highlight]");
  if (word) scrub(word, { "--drawn": 0 }, { "--drawn": 1 }, { trigger: word, start: "top 88%", end: "top 52%" });
};
const withMotion = (scene: () => void) => {
  const media = gsap.matchMedia();
  media.add(MOTION_OK, scene);
  return () => media.revert();
};
// Names of the first two fields rise from under their lines while the sheet arrives
const fields: Scene = (section) =>
  withMotion(() => {
    section.querySelectorAll("[data-field-name]").forEach((name, index) => {
      if (index < 2) scrub(name, { yPercent: 46 }, { yPercent: 0 }, { trigger: name.closest("a"), start: "top 72%", end: "top 34%" });
    });
  });
const projects: Scene = (section) =>
  withMotion(() => {
    paintHighlight(section);
    drawnByScroll(section.querySelector("[data-worm] path"), section, "top 85%", "top 30%");
  });
const questions: Scene = (section) => withMotion(() => paintHighlight(section));
// Scrolling down moves three huge lines sideways, each at its own speed, and draws a wave behind them
const benefits: Scene = (section) =>
  withMotion(() => {
    section.setAttribute("data-moving", "");
    const rows = [...section.querySelectorAll<HTMLElement>("[data-line]")].map((line, index) => ({ line, wave: line.querySelector("path"), index, from: 0, to: 0 }));
    const at = { along: 0, entered: 0 };
    const put = () =>
      rows.forEach(({ line, wave, index, from, to }) => {
        line.style.transform = `translate3d(${from + (to - from) * at.along}px,0,0)`;
        if (!wave) return;
        const drawn = gsap.utils.clamp(0, 1, at.along * 1.5 - index * 0.22 + (index ? 0 : at.entered * 0.3));
        wave.style.opacity = drawn ? "1" : "0";
        wave.style.strokeDashoffset = String(1 - drawn);
      });
    const fit = () => {
      const screen = window.innerWidth;
      let farthest = 0;
      rows.forEach((row) => {
        const { offsetWidth: width, offsetHeight: height } = row.line;
        const waves = Math.max(4, 2 * Math.round(width / height / 3));
        const step = width / waves;
        const side = row.index % 2 ? -1 : 1;
        row.from = row.index * screen * 0.2;
        row.to = Math.min(0, screen - width);
        farthest = Math.max(farthest, row.from - row.to);
        let path = `M${height * 0.1} ${height * 0.52}Q${step * 0.5} ${height * (0.52 - side * 0.36)} ${step} ${height * 0.52}`;
        for (let wave = 1; wave < waves; wave += 1) path += `T${step * (wave + 1) - (wave === waves - 1 ? height * 0.1 : 0)} ${height * 0.52}`;
        row.wave?.setAttribute("d", path);
        row.wave?.setAttribute("stroke-width", String(height * 0.2));
      });
      section.style.height = `${window.innerHeight + farthest * 1.1}px`;
      put();
    };
    let screen = window.innerWidth;
    const resize = () => {
      if (window.innerWidth === screen) return;
      screen = window.innerWidth;
      fit();
    };
    let alive = true;
    fit();
    document.fonts.ready.then(() => {
      if (!alive) return;
      fit();
      ScrollTrigger.refresh(true);
    });
    window.addEventListener("resize", resize);
    gsap.to(at, { entered: 1, ease: "none", onUpdate: put, scrollTrigger: { trigger: section, start: "top 75%", end: "top top", scrub: 0.3 } });
    gsap.to(at, { along: 1, ease: "none", onUpdate: put, scrollTrigger: { trigger: section, start: "top top", end: "bottom bottom", scrub: 0.3 } });
    return () => {
      alive = false;
      window.removeEventListener("resize", resize);
      section.removeAttribute("data-moving");
      section.style.height = "";
      rows.forEach(({ line }) => (line.style.transform = ""));
    };
  });
// One wide wave runs through all five steps, a pencil draws it and lights up the step it passes
const steps: Scene = (section) => {
  const list = section.querySelector<HTMLElement>("[data-steps]");
  const line = section.querySelector<SVGPathElement>("[data-wave] path");
  const pencil = section.querySelector<SVGGElement>("[data-pencil]");
  if (!list || !line || !pencil) return;
  const items = [...list.querySelectorAll<HTMLElement>("li")];
  const narrow = window.matchMedia("(max-width: 900px)");
  let reached: number[] = [];
  const at = { drawn: 0 };
  let live = false;
  const put = () => {
    if (!live) return;
    const point = line.getPointAtLength(line.getTotalLength() * at.drawn);
    pencil.setAttribute("transform", `translate(${point.x} ${point.y}) rotate(${Math.sin(at.drawn * 70) * 8}) scale(${narrow.matches ? 0.7 : 1.7})`);
    line.style.strokeDashoffset = String(1 - at.drawn);
    items.forEach((item, index) => item.toggleAttribute("data-on", at.drawn >= reached[index]));
  };
  const fit = () => {
    const { offsetWidth: width, offsetHeight: height } = list;
    if (narrow.matches) {
      line.setAttribute("d", items.reduce((path, item, index) => {
        const [top, bottom] = [item.offsetTop, item.offsetTop + item.offsetHeight];
        const side = index % 2 ? -2 : 34;
        return `${path}C${side} ${top + (bottom - top) * 0.35} ${side} ${top + (bottom - top) * 0.65} 16 ${bottom}`;
      }, "M16 10"));
    } else {
      const middle = height / 2;
      const step = width / items.length;
      const beyond = window.innerWidth * 0.1;
      line.setAttribute("d", `${items.reduce((path, _item, index) => {
        const y = middle + (index % 2 ? -WAVE_RISE : WAVE_RISE);
        const x = index * step;
        return `${path}C${x + step * 0.36} ${y} ${x + step * 0.64} ${y} ${x + step} ${middle}`;
      }, `M${-beyond} ${middle}L0 ${middle}`)}L${width + beyond} ${middle}`);
    }
    reached = items.map((item, index) => (narrow.matches ? Math.max(0.01, item.offsetTop / height) : STEPS_SHARE.first + index * STEPS_SHARE.next));
    put();
  };
  const size = new ResizeObserver(fit);
  fit();
  size.observe(list);
  const media = gsap.matchMedia();
  media.add({ wide: `${MOTION_OK} and (min-width: 901px)`, phone: `${MOTION_OK} and (max-width: 900px)` }, ({ conditions }) => {
    live = true;
    section.setAttribute("data-live", "");
    line.style.strokeDasharray = "1 2";
    put();
    const wide = conditions?.wide;
    gsap.to(at, {
      drawn: 1,
      ease: "none",
      onUpdate: put,
      scrollTrigger: { trigger: list, start: wide ? "top 82%" : "top 70%", end: wide ? "center 45%" : "bottom 70%", scrub: 0.4 },
    });
    return () => {
      live = false;
      section.removeAttribute("data-live");
      line.style.strokeDasharray = line.style.strokeDashoffset = "";
    };
  });
  return () => {
    size.disconnect();
    media.revert();
  };
};
const caseStudy: Scene = (section) =>
  withMotion(() => {
    const picture = section.querySelector<HTMLElement>("[data-case-picture]");
    const number = section.querySelector<HTMLElement>("[data-count]");
    if (picture) {
      drawnByScroll(picture.querySelector("path"), picture, "top 85%", "top 22%");
      gsap.from(picture.querySelector("img"), { y: 110, rotation: -7, scale: 0.9, duration: 1.2, ease: "back.out(1.5)", scrollTrigger: { trigger: picture, start: "center 82%" } });
    }
    paintHighlight(section);
    if (!number) return;
    const final = number.textContent ?? "";
    const goal = Number(number.dataset.count);
    let count: gsap.core.Tween | void;
    ScrollTrigger.create({
      trigger: number,
      start: "top 85%",
      once: true,
      onEnter: () => {
        const show = (value: number) => (number.textContent = value >= goal ? final : `+${(Math.round(value / 10) * 10).toLocaleString("cs")} %`);
        count = countTo(goal, 0, show, 1.5, "power3.out");
      },
    });
    return () => {
      count?.kill();
      number.textContent = final;
    };
  });
export const SCENES = { fields, projects, benefits, steps, caseStudy, questions };
export type SceneName = keyof typeof SCENES;