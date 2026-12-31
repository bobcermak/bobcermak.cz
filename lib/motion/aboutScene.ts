import { gsap, MOTION_OK, motionAllowed, MOUSE } from "./setup";

export const ABOUT_ZIGZAG = "M20 60L560 20L40 190L590 130L20 320L590 260L30 450L590 390L20 580L590 520L30 700L580 650";
const WIDE = { width: 1440, height: 860, from: 470 };
const NAMESPACE = "http://www.w3.org/2000/svg";
const CORNER = 44;
const DECODE_WAIT_MS = 1500;
const after = (wait: number) => new Promise<void>((resolve) => window.setTimeout(resolve, wait));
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
// The drawing grows with the width, so on a wide screen the line is flattened to stay inside the section all the way to the right
export const layWideLine = (section: HTMLElement) => {
  const line = section.querySelector<SVGPathElement>("[data-word=wide] > path");
  if (!line) return () => {};
  const lay = () => {
    const { clientWidth: width, clientHeight: height } = section;
    if (!width) return;
    const seen = height / Math.max(width / WIDE.width, height / WIDE.height);
    const share = (seen - WIDE.from) / (WIDE.height - WIDE.from);
    const at = (y: number) => (WIDE.from + (y - WIDE.from) * share).toFixed(1);
    line.setAttribute("d", `M109 470C96 ${at(640)} 150 ${at(806)} 400 ${at(790)}C660 ${at(774)} 700 ${at(716)} 930 ${at(742)}C1130 ${at(764)} 1230 ${at(850)} 1540 ${at(730)}`);
  };
  const size = new ResizeObserver(lay);
  size.observe(section);
  return () => size.disconnect();
};
// On a phone the line runs through the gap between the photo and the heading, so the paint never covers it
export const layPhoneLine = (section: HTMLElement) => {
  const svg = section.querySelector<SVGSVGElement>("[data-word=phone]");
  const line = svg?.querySelector<SVGPathElement>(":scope > path");
  const word = svg?.querySelector("[data-word-text]");
  const photo = section.querySelector<HTMLElement>("[data-photo]");
  const title = section.querySelector("h2");
  if (!svg || !line || !word || !photo || !title) return () => {};
  const lay = () => {
    const { clientWidth: width, clientHeight: height } = section;
    if (!window.matchMedia(NARROW).matches || !width) return;
    const from = section.getBoundingClientRect().top;
    const scale = Math.min(Math.max(width / 390, height / 900), photo.offsetLeft / 90);
    const above = photo.offsetTop + photo.offsetHeight * 1.1;
    const below = title.getBoundingClientRect().top - from;
    const y = (above + below) / 2 + 4;
    const [x, start] = [55 * scale, 308 * scale];
    svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
    word.setAttribute("transform", `scale(${scale})`);
    line.setAttribute("stroke-width", Math.max(8, Math.min(40 * scale, (below - above) * 0.62)).toFixed(1));
    line.setAttribute("d", [
      `M${x} ${start}C${x - 14 * scale} ${(start + y) / 2} ${x - 26 * scale} ${y + 4} ${x + 46 * scale} ${y + 4}`,
      `C${width * 0.5} ${y + 4} ${width * 0.62} ${y - 10} ${width * 0.76} ${y - 6}S${width} ${y + 8} ${width + 50} ${y - 4}`,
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
  const strokes = [word, line, under];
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
    .to(under, { strokeDashoffset: 0, duration: 1.15, ease: "power1.inOut" }, 0)
    .to(reveal, { strokeDashoffset: 0, duration: 1.35, ease: "power1.inOut" }, 0.2)
    .fromTo(
      letters,
      { yPercent: 110, rotation: (index: number) => (index % 2 ? 26 : -26), autoAlpha: 0 },
      { yPercent: 0, rotation: 0, autoAlpha: 1, duration: 0.6, stagger: 0.05, ease: "back.out(2)" },
      0.3
    )
    .fromTo(texts, { y: 34, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.55, stagger: 0.14, ease: "power3.out" }, 0.6)
    .to(signature, { clipPath: "inset(-10% 0% -10% 0)", duration: 1.1, ease: "power2.inOut" }, 1.25)
    .set(image, { autoAlpha: 1 }, 1.6)
    .to(front, { opacity: 0, duration: 0.2 }, 1.62);
  let alive = true;
  let timer = 0;
  const start = () => {
    draw(word, 650, 0, "cubic-bezier(.5,0,.8,.6)");
    draw(line, 2100, 560, "cubic-bezier(.25,.4,.2,1)");
    image.loading = "eager";
    const ready = Promise.race([image.decode(), after(DECODE_WAIT_MS)]).catch(() => {}).then(() => picture.setAttribute("href", image.currentSrc || image.src));
    timer = window.setTimeout(() => void ready.then(() => void (alive && timeline.play())), 420);
  };
  const observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      start();
    },
    { rootMargin: "0px 0px -38% 0px" }
  );
  observer.observe(photo);
  return () => {
    alive = false;
    observer.disconnect();
    window.clearTimeout(timer);
    timeline.kill();
    finish();
    gsap.set(photo, { clearProps: "transform" });
    section.removeAttribute("data-drawn");
  };
};