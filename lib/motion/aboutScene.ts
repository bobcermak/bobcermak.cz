import { gsap, MOTION_OK, motionAllowed, MOUSE, ScrollTrigger } from "./setup";

export const ABOUT_ZIGZAG = "M20 60L560 20L40 190L590 130L20 320L590 260L30 450L590 390L20 580L590 520L30 700L580 650";
const WIDE = { width: 1440, height: 860, from: 470, half: 38, line: 109, left: 49, edge: 42 };
const EXIT = 0.62;
const PHONE_SHIFT = -21;
const SCRIBBLE = { left: 0.216, bottom: 1.126, gap: 34 };
const NAMESPACE = "http://www.w3.org/2000/svg";
const CORNER = 44;
const WORD_LEAD_MS = 120;
const NARROW = "(max-width: 900px)";
type Parts = { photo: HTMLElement; under: SVGPathElement; image: HTMLImageElement; title: HTMLElement; signature: HTMLElement; word: SVGPathElement; line: SVGPathElement };
const node = (name: string, attributes: Record<string, string | number>, children: Element[] = []) => {
  const element = document.createElementNS(NAMESPACE, name);
  Object.entries(attributes).forEach(([key, value]) => element.setAttribute(key, String(value)));
  element.append(...children);
  return element;
};
const cover = (children: Element[]) => {
  const svg = node("svg", { viewBox: "0 0 610 740", preserveAspectRatio: "none", fill: "none", "aria-hidden": "true" }, children) as SVGSVGElement;
  svg.style.cssText = `position:absolute;left:-14%;top:-10.05%;width:128%;height:120.1%;max-width:none;overflow:visible;z-index:1`;
  return svg;
};
const partsOf = (section: HTMLElement): Parts | null => {
  const narrow = window.matchMedia(NARROW).matches;
  const background = section.querySelector(narrow ? "[data-word=phone]" : "[data-word=wide]");
  const parts = {
    photo: section.querySelector<HTMLElement>("[data-photo]"),
    under: section.querySelector<SVGPathElement>("[data-photo-paint] path"),
    image: section.querySelector<HTMLImageElement>("[data-photo] img"),
    title: section.querySelector<HTMLElement>("h2"),
    signature: section.querySelector<HTMLElement>("[data-signature]"),
    word: background?.querySelector<SVGPathElement>("mask path"),
    line: background?.querySelector<SVGPathElement>(":scope > path"),
  };
  return Object.values(parts).every(Boolean) ? (parts as Parts) : null;
};
// The word and its line keep clear of the scribble behind the photo, pass under it and slip behind the next section at 62 % of the width
export const layWideLine = (section: HTMLElement) => {
  const line = section.querySelector<SVGPathElement>("[data-word=wide] > path");
  const word = section.querySelector("[data-word=wide] > [data-word-text]");
  const photo = section.querySelector<HTMLElement>("[data-photo]");
  if (!line || !word || !photo) return () => {};
  const lay = () => {
    const { clientWidth: width, clientHeight: height } = section;
    if (!width) return;
    const scale = Math.max(width / WIDE.width, height / WIDE.height);
    const right = width / scale;
    const floor = height / scale;
    const scribbleLeft = photo.offsetLeft - photo.offsetWidth * SCRIBBLE.left;
    const scribbleBottom = photo.offsetTop + photo.offsetHeight * SCRIBBLE.bottom;
    const x = Math.max(WIDE.edge, Math.min(WIDE.left, (scribbleLeft - SCRIBBLE.gap) / scale - WIDE.half));
    const bend = (scribbleBottom + SCRIBBLE.gap) / scale + WIDE.half;
    const exit = right * EXIT;
    const turn = x + 221;
    const run = exit - turn;
    word.setAttribute("transform", `translate(${(x - WIDE.line).toFixed(1)} 0)`);
    const at = (x: number, y: number) => `${x.toFixed(1)} ${y.toFixed(1)}`;
    line.setAttribute("d", [
      `M${at(x, WIDE.from)}C${at(x - 2, WIDE.from + (bend - WIDE.from) * 0.9)} ${at(x + 26, bend - 8)} ${at(turn, bend)}`,
      `C${at(turn + run * 0.45, bend + 14)} ${at(exit - run * 0.2, bend + (floor - bend) * 0.35)} ${at(exit, floor)}`,
      `L${at(exit + (run * 0.2 * 74) / ((floor - bend) * 0.65), floor + 74)}`,
    ].join(""));
  };
  const size = new ResizeObserver(lay);
  size.observe(section);
  return () => size.disconnect();
};
// On a phone the line leaves through the gap above the heading, comes back beside the signature and slips behind the next section
export const layPhoneLine = (section: HTMLElement) => {
  const svg = section.querySelector<SVGSVGElement>("[data-word=phone]");
  const line = svg?.querySelector<SVGPathElement>(":scope > path");
  const word = svg?.querySelector("[data-word-text]");
  const photo = section.querySelector<HTMLElement>("[data-photo]");
  const title = section.querySelector("h2");
  const signature = section.querySelector("[data-signature]");
  if (!svg || !line || !word || !photo || !title || !signature) return () => {};
  const lay = () => {
    const { clientWidth: width, clientHeight: height } = section;
    if (!window.matchMedia(NARROW).matches || !width) return;
    const from = section.getBoundingClientRect().top;
    const scale = Math.min(Math.max(width / 390, height / 900), photo.offsetLeft / 90);
    const above = photo.offsetTop + photo.offsetHeight * SCRIBBLE.bottom;
    const { top, bottom } = title.getBoundingClientRect();
    const below = top - from;
    const y = (above + below) / 2 + 4;
    const [x, start] = [(55 + PHONE_SHIFT) * scale, 308 * scale];
    svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
    word.setAttribute("transform", `scale(${scale}) translate(${PHONE_SHIFT} 0)`);
    const thick = Math.max(8, Math.min(40 * scale, (below - above) * 0.62));
    const end = Math.max(y, bottom - from - thick / 2);
    const out = width + thick;
    const back = signature.getBoundingClientRect().top - from;
    line.setAttribute("stroke-width", thick.toFixed(1));
    line.setAttribute("d", [
      `M${x} ${start}C${x - 14 * scale} ${(start + y) / 2} ${x - 10 * scale} ${y - 6} ${x + 46 * scale} ${y - 4}`,
      `C${width * 0.52} ${y} ${width * 0.72} ${y + (end - y) * 0.45} ${out} ${end}`,
      `C${out + 60} ${end + 60} ${out} ${back - 90} ${out} ${back}`,
      `C${out} ${back + (height - back) * 0.6} ${width * EXIT} ${height - (height - back) * 0.45} ${width * EXIT} ${height}V${height + thick}`,
    ].join(""));
  };
  const size = new ResizeObserver(lay);
  size.observe(section);
  return () => size.disconnect();
};
// The photo leans after the mouse, on a phone it drifts with the scroll
export const movePhoto = (section: HTMLElement) => {
  const photo = section.querySelector<HTMLElement>("[data-photo]");
  if (!photo) return () => {};
  const media = gsap.matchMedia();
  media.add({ mouse: `${MOTION_OK} and ${MOUSE}`, touch: `${MOTION_OK} and (max-width: 900px), ${MOTION_OK} and (hover: none)` }, ({ conditions }) => {
    if (!conditions?.mouse) {
      gsap.fromTo(photo, { y: 46 }, { y: -26, ease: "none", scrollTrigger: { trigger: photo, start: "top bottom", end: "bottom top", scrub: 0.4 } });
      return;
    }
    const pace = { duration: 0.7, ease: "power3" };
    gsap.set(photo, { transformPerspective: 1100 });
    const turnY = gsap.quickTo(photo, "rotationY", pace);
    const turnX = gsap.quickTo(photo, "rotationX", pace);
    const lean = ({ clientX, clientY }: PointerEvent) => {
      const { left, top, width, height } = photo.getBoundingClientRect();
      turnY(gsap.utils.clamp(-11, 11, (clientX - left - width / 2) / 46));
      turnX(gsap.utils.clamp(-9, 9, -(clientY - top - height / 2) / 52));
    };
    const rest = () => {
      turnY(0);
      turnX(0);
    };
    section.addEventListener("pointermove", lean);
    section.addEventListener("pointerleave", rest);
    return () => {
      section.removeEventListener("pointermove", lean);
      section.removeEventListener("pointerleave", rest);
    };
  });
  return () => media.revert();
};
// The brush follows the scroll down to the next section and never goes back
const drawLine = (section: HTMLElement, line: SVGPathElement) => {
  line.style.cssText = "stroke-dasharray:1 2;stroke-dashoffset:1;opacity:0";
  let reached = 0;
  let written = false;
  const follow = () => {
    if (!written || !reached) return;
    gsap.set(line, { opacity: 1 });
    gsap.to(line, { strokeDashoffset: 1 - reached, duration: 0.7, ease: "power2.out", overwrite: "auto", onComplete: reached === 1 ? stop : undefined });
  };
  const trigger = ScrollTrigger.create({
    trigger: section,
    start: "top 55%",
    end: "bottom bottom",
    onUpdate: ({ progress }) => {
      if (progress <= reached) return;
      reached = progress;
      follow();
    },
  });
  const stop = () => {
    trigger.kill();
    gsap.killTweensOf(line);
    line.style.cssText = "";
  };
  const write = () => {
    written = true;
    reached = Math.max(reached, trigger.progress);
    follow();
  };
  return { write, stop };
};
// A brush writes Liberec and runs on as a line, then the photo and the texts follow, all of it only once
export const playAbout = (section: HTMLElement) => {
  const parts = motionAllowed() ? partsOf(section) : null;
  if (!parts) return () => {};
  const { photo, under, image, title, signature, word, line } = parts;
  const width = photo.offsetWidth || 272;
  const corner = { x: (CORNER * 610) / (width * 1.28), y: (CORNER * 740) / ((width * 4) / 3 * 1.201) };
  const reveal = node("path", {
    d: ABOUT_ZIGZAG, pathLength: 1, stroke: "#fff", "stroke-width": 150, "stroke-linecap": "round", "stroke-linejoin": "round",
    "stroke-dasharray": "1 2", "stroke-dashoffset": 1,
  });
  const { x: rx, y: ry } = corner;
  const shape = `M67 ${62 + ry}A${rx} ${ry} 0 0 1 ${67 + rx} 62H${543 - rx}A${rx} ${ry} 0 0 1 543 ${62 + ry}V${678 - ry}A${rx} ${ry} 0 0 1 ${543 - rx} 678H67Z`;
  const picture = node("image", { x: 67, y: 62, width: 476, height: 616, preserveAspectRatio: "none", "clip-path": "url(#about-photo-shape)" });
  const front = cover([
    node("mask", { id: "about-photo-paint", maskUnits: "userSpaceOnUse", x: -60, y: -60, width: 730, height: 860 }, [reveal]),
    node("clipPath", { id: "about-photo-shape" }, [node("path", { d: shape })]),
    node("g", { mask: "url(#about-photo-paint)" }, [picture]),
  ]);
  photo.append(front);
  const strokes = [word, under];
  const brush = drawLine(section, line);
  strokes.forEach((path) => (path.style.cssText = "stroke-dasharray:1 2;stroke-dashoffset:1;opacity:0"));
  const letters = title.querySelectorAll("[data-letter]");
  const running: Animation[] = [];
  const draw = (path: Element, duration: number, delay: number, easing: string) =>
    running.push(
      path.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 20, delay, fill: "both" }),
      path.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration, delay, easing, fill: "both" })
    );
  const texts = section.querySelectorAll("[data-about-text]");
  gsap.set(image, { autoAlpha: 0 });
  gsap.set([...letters, ...texts], { autoAlpha: 0 });
  gsap.set(signature, { clipPath: "inset(-10% 100% -10% 0)" });
  const finish = () => {
    running.splice(0).forEach((animation) => animation.cancel());
    strokes.forEach((path) => (path.style.cssText = ""));
    front.remove();
    gsap.set([image, signature, ...letters, ...texts], { clearProps: "all" });
    section.setAttribute("data-drawn", "");
  };
  const timeline = gsap
    .timeline({ paused: true, onComplete: finish })
    .from(photo, { rotation: -9, scale: 0.86, duration: 1.5, ease: "elastic.out(1,.6)" }, 0)
    .set(under, { opacity: 1 }, 0.02)
    .to(under, { strokeDashoffset: 0, duration: 0.9, ease: "power1.inOut" }, 0)
    .to(reveal, { strokeDashoffset: 0, duration: 1, ease: "power1.inOut" }, 0.1)
    .fromTo(
      letters,
      { yPercent: 110, rotation: (index: number) => (index % 2 ? 26 : -26), autoAlpha: 0 },
      { yPercent: 0, rotation: 0, autoAlpha: 1, duration: 0.5, stagger: 0.03, ease: "back.out(2)" },
      0
    )
    .fromTo(texts, { y: 34, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.45, stagger: 0.08, ease: "power3.out" }, 0.1)
    .to(signature, { clipPath: "inset(-10% 0% -10% 0)", duration: 0.9, ease: "power2.inOut" }, 0.6)
    .set(image, { autoAlpha: 1 }, 1.15)
    .to(front, { opacity: 0, duration: 0.2 }, 1.17);
  let alive = true;
  let timer = 0;
  let lineTimer = 0;
  const load = () => {
    image.loading = "eager";
    image.decode().catch(() => {}).then(() => alive && picture.setAttribute("href", image.currentSrc || image.src));
  };
  const start = () => {
    draw(word, 650, 0, "cubic-bezier(.5,0,.8,.6)");
    lineTimer = window.setTimeout(brush.write, 560);
    timer = window.setTimeout(() => timeline.play(), WORD_LEAD_MS);
  };
  const once = (run: () => void, rootMargin: string) =>
    new IntersectionObserver(
      ([entry], self) => {
        if (!entry.isIntersecting) return;
        self.disconnect();
        run();
      },
      { rootMargin }
    );
  const loader = once(load, "150% 0px");
  const observer = once(start, "0px 0px -12% 0px");
  loader.observe(photo);
  observer.observe(photo);
  return () => {
    alive = false;
    loader.disconnect();
    observer.disconnect();
    window.clearTimeout(timer);
    window.clearTimeout(lineTimer);
    timeline.kill();
    brush.stop();
    finish();
    gsap.set(photo, { clearProps: "transform" });
    section.removeAttribute("data-drawn");
  };
};