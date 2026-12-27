const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = (selector) => document.querySelector(selector);
const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

// Runs once the page is really on screen: a new, preloaded or background tab would play the intro unseen
const whenSeen = (run) => {
  let done = false;
  const go = () => {
    if (done) return;
    done = true;
    requestAnimationFrame(run);
  };
  const wait = () => {
    if (!PerformanceObserver.supportedEntryTypes?.includes("paint")) return requestAnimationFrame(go);
    new PerformanceObserver(go).observe({ type: "paint", buffered: true });
    if (document.visibilityState === "visible") setTimeout(go, 1500);
  };
  if (document.prerendering) document.addEventListener("prerenderingchange", wait, { once: true });
  else wait();
};

// Draws the window line by line, the crayon leads every stroke and stops half way
const drawWindow = () => {
  const crayon = $("#pastelka");
  const lines = [...document.querySelectorAll(".okno .k")].map((path) => ({ path, length: path.getTotalLength() }));
  lines.forEach(({ path, length }) => {
    path.style.strokeDasharray = `${length} ${length * 2}`;
    path.style.strokeDashoffset = length;
    path.style.opacity = 0;
  });
  document.body.classList.add("kresli");
  let index = 0;
  let begin;
  const frame = (now) => {
    begin ??= now + 250;
    const { path, length } = lines[index];
    const time = Math.min(620, 150 + length * 0.32);
    const progress = ease(Math.min(1, Math.max(0, (now - begin) / time)));
    const tip = path.getPointAtLength(length * progress);
    path.style.opacity = progress > 0 ? 1 : 0;
    path.style.strokeDashoffset = length * (1 - progress);
    crayon.setAttribute("transform", `translate(${tip.x} ${tip.y})`);
    if (progress === 1) {
      path.style.strokeDasharray = path.style.strokeDashoffset = "";
      index += 1;
      begin = now + 40;
    }
    if (index < lines.length) requestAnimationFrame(frame);
    else document.body.classList.remove("kresli");
  };
  whenSeen(() => requestAnimationFrame(frame));
};

if (!still) {
  drawWindow();
  const easing = "cubic-bezier(.45,0,.15,1)";
  const mark = $(".znacka path");
  mark.style.strokeDasharray = "1 2";
  mark.animate(
    [{ strokeDashoffset: 1, opacity: 0 }, { opacity: 1, offset: 0.03 }, { strokeDashoffset: 0, opacity: 1 }],
    { duration: 1000, easing, fill: "both" }
  ).onfinish = () => (mark.style.strokeDasharray = "");
  [[".nater", "-100%"], [".nater i", "100%"]].forEach(([selector, from]) =>
    $(selector).animate([{ transform: `translateX(${from})` }, { transform: "none" }], {
      duration: 800,
      delay: 500,
      easing,
      fill: "backwards",
    })
  );
}

const canvas = $("#kresba");
const pen = canvas.getContext("2d");
const tip = $("#tip");
const erase = $("#smazat");
const paper = getComputedStyle(document.documentElement).getPropertyValue("--papir").trim();
let strokes = [];
let current = null;

const line = (points) => {
  pen.beginPath();
  pen.moveTo(points[0][0], points[0][1]);
  points.slice(1).forEach(([x, y], i) => {
    const [px, py] = points[i];
    pen.quadraticCurveTo(px, py, (px + x) / 2, (py + y) / 2);
  });
  const last = points[points.length - 1];
  pen.lineTo(last[0] + 0.1, last[1]);
  pen.stroke();
};
const paint = () => {
  pen.clearRect(0, 0, canvas.width, canvas.height);
  strokes.forEach(line);
};
const fit = () => {
  const ratio = Math.min(2, devicePixelRatio || 1);
  const { offsetWidth, offsetHeight } = $("main");
  canvas.width = offsetWidth * ratio;
  canvas.height = offsetHeight * ratio;
  pen.scale(ratio, ratio);
  pen.lineCap = pen.lineJoin = "round";
  pen.lineWidth = innerWidth > 900 ? 24 : 17;
  pen.strokeStyle = paper;
  const fits = document.documentElement.scrollHeight <= innerHeight + 1;
  $("main").classList.toggle("vejde", fits);
  tip.hidden = strokes.length > 0;
  paint();
};

addEventListener("pointerdown", (event) => {
  const scrolls = event.pointerType === "touch" && !event.target.closest(".vejde,.okno");
  if (!event.isPrimary || event.button || scrolls || event.target.closest("a,button,.logo")) return;
  current = [[event.clientX + scrollX, event.clientY + scrollY]];
  strokes.push(current);
  paint();
});
addEventListener("pointermove", (event) => {
  if (!current || !event.isPrimary) return;
  current.push([event.clientX + scrollX, event.clientY + scrollY]);
  paint();
});
const lift = () => {
  if (!current) return;
  current = null;
  tip.hidden = true;
  erase.hidden = false;
};
addEventListener("pointerup", lift);
addEventListener("pointercancel", lift);

erase.addEventListener("click", () => {
  const clear = () => {
    strokes = [];
    paint();
    erase.hidden = true;
    fit();
  };
  if (still) return clear();
  canvas.animate([{ clipPath: "inset(0)" }, { clipPath: "inset(0 0 0 100%)" }], {
    duration: 420,
    easing: "cubic-bezier(.45,0,.15,1)",
  }).onfinish = clear;
});
addEventListener("resize", fit);
fit();
document.fonts?.ready.then(fit);

const copy = $("#kopirovat");
const address = $(".adresa");
let copyTimer = 0;

// Copies the address and confirms it, a blocked clipboard leaves the address selected
copy.addEventListener("click", async () => {
  let done = true;
  try {
    await navigator.clipboard.writeText(address.textContent);
  } catch {
    getSelection().selectAllChildren(address);
    done = document.execCommand("copy");
  }
  $(".hlas").textContent = done ? "E-mail je zkopírovaný." : "Kopírování nešlo, adresa je označená.";
  if (!done) return;
  getSelection().removeAllRanges();
  copy.classList.add("hotovo");
  clearTimeout(copyTimer);
  copyTimer = setTimeout(() => {
    copy.classList.remove("hotovo");
    $(".hlas").textContent = "";
  }, 2200);
});