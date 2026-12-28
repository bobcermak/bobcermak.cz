const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const mouse = matchMedia("(hover: hover) and (pointer: fine)").matches;
const logo = document.querySelector(".logo");
const mark = logo.querySelector("svg");
const softCurve = "cubic-bezier(.4,0,.3,1)";
let playing = false;

const splitLetters = (element, name) => {
  const text = [...element.childNodes].find((node) => node.nodeType === 3 && node.textContent.trim());
  const wrap = document.createElement("span");
  wrap.className = name;
  [...text.textContent].forEach((letter) => {
    if (letter === " ") return wrap.append(" ");
    const item = document.createElement("i");
    item.textContent = letter;
    wrap.append(item);
  });
  text.replaceWith(wrap);
};

const wave = (name, lift, turn, delay) =>
  logo.querySelectorAll(`.${name} i`).forEach((letter, n) =>
    letter.animate(
      [
        { transform: "none" },
        { transform: `translateY(${lift}px) rotate(${n % 2 ? turn : -turn}deg) scale(1.14)`, offset: 0.4 },
        { transform: "none" },
      ],
      { duration: 620, delay: delay + n * 38, easing: "cubic-bezier(.35,0,.35,1)" }
    )
  );

// Redraws the mark over a paint stroke, spins it in a jump, splashes drops and waves the name
const playLogo = () => {
  if (playing || calm) return;
  playing = true;
  const line = mark.querySelector("path");
  const jump = 760;
  const paint = document.createElement("span");
  paint.className = "logo-paint";
  paint.innerHTML = `<svg viewBox="0 0 100 100" fill="none" stroke-linecap="round" stroke-linejoin="round"><path pathLength="1" d="${line.getAttribute("d")}" stroke-width="34" stroke-dasharray="1 2" stroke-dashoffset="1"/></svg>${"<i></i>".repeat(9)}`;
  logo.append(paint);

  line.animate(
    [{ strokeDasharray: "1 2", strokeDashoffset: 0 }, { strokeDasharray: "1 2", strokeDashoffset: -1 }],
    { duration: 200, easing: "ease-in", fill: "forwards" }
  ).onfinish = ({ target }) => {
    line.animate(
      [{ strokeDasharray: "1 2", strokeDashoffset: 1 }, { strokeDasharray: "1 2", strokeDashoffset: 0 }],
      { duration: 620, easing: softCurve }
    );
    target.cancel();
  };

  const under = paint.querySelector("path");
  under.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], {
    duration: 600,
    delay: 130,
    easing: softCurve,
    fill: "both",
  }).onfinish = () =>
    under.animate([{ strokeWidth: 34 }, { strokeWidth: 44, offset: 0.3 }, { strokeWidth: 0 }], {
      duration: 460,
      delay: 60,
      easing: "ease-in-out",
      fill: "forwards",
    });

  const up = "cubic-bezier(.2,.6,.4,1)";
  const fall = "cubic-bezier(.6,0,.8,.4)";
  mark.animate(
    [
      { translate: "0 0", easing: up },
      { translate: "0 -13px", offset: 0.42, easing: fall },
      { translate: "0 0", offset: 0.82, easing: up },
      { translate: "0 -3px", offset: 0.91, easing: fall },
      { translate: "0 0" },
    ],
    { duration: 780, delay: jump }
  );
  mark.animate([{ scale: "1" }, { scale: "1.2" }, { scale: "1" }], { duration: 780, delay: jump, easing: "ease-in-out" });
  mark.animate([{ rotate: "0deg" }, { rotate: "-360deg" }], {
    duration: 780,
    delay: jump,
    easing: "cubic-bezier(.45,.05,.25,1)",
  }).onfinish = () =>
    setTimeout(() => {
      paint.remove();
      playing = false;
    }, 120);

  paint.querySelectorAll("i").forEach((drop, n) => {
    const size = 5 + ((n * 7) % 6);
    const angle = (n / 9) * Math.PI * 2 - 0.4;
    const reach = 40 + ((n * 13) % 22);
    const x = Math.cos(angle) * reach;
    const y = Math.sin(angle) * reach * 0.8;
    drop.style.cssText = `width:${size}px;height:${size}px;margin:${-size / 2}px`;
    drop.animate(
      [
        { transform: "translate(0,0) scale(0)", easing: "cubic-bezier(.1,.7,.4,1)" },
        { transform: `translate(${x}px,${y}px) scale(1.2)`, offset: 0.5, easing: "cubic-bezier(.5,0,.9,.5)" },
        { transform: `translate(${x * 1.15}px,${y + 26}px) scale(0)` },
      ],
      { duration: 760, delay: jump + 40 + n * 8, fill: "both" }
    );
  });
  wave("letters", -12, 15, jump - 60);
  wave("small-letters", 9, 24, jump + 120);
};

if (!calm) {
  splitLetters(logo.querySelector(".name"), "letters");
  splitLetters(logo.querySelector("small"), "small-letters");
  logo.addEventListener("pointerenter", (event) => event.pointerType !== "touch" && playLogo());
  logo.addEventListener("pointerdown", (event) => event.pointerType === "touch" && playLogo());
  if (!mouse) whenSeen(() => setTimeout(playLogo, 2600));
}

// Dot with four brackets that lock onto buttons, buttons lean towards the pointer and spring back
const startCursor = () => {
  const cursor = document.createElement("div");
  cursor.className = "cursor";
  cursor.setAttribute("aria-hidden", "true");
  cursor.innerHTML = "<div><i></i><i></i><i></i><i></i></div><b></b>";
  document.body.append(cursor);
  document.documentElement.classList.add("custom-cursor");
  const [frame, dot] = cursor.children;
  const box = { x: 0, y: 0, w: 38, h: 38 };
  const point = { x: -999, y: -999, seen: false, down: false };
  const magnets = [...document.querySelectorAll(".btn,#erase,#copy")].map((element) => ({
    element,
    icon: element.querySelector("i"),
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
  }));
  let locked = null;
  let before = performance.now();

  const limit = (value) => Math.max(-9, Math.min(9, value));
  const reach = (magnet) => {
    const rect = magnet.element.getBoundingClientRect();
    const dx = point.x - (rect.left - magnet.x + rect.width / 2);
    const dy = point.y - (rect.top - magnet.y + rect.height / 2);
    const gap = Math.max(Math.abs(dx) - rect.width / 2, Math.abs(dy) - rect.height / 2);
    return { magnet, dx, dy, gap: rect.width ? gap : Infinity };
  };
  const lean = ({ magnet, dx, dy, gap }, near, steps, part) => {
    const { element, icon } = magnet;
    if (gap === Infinity) return;
    if (near) {
      magnet.x += (limit(dx * 0.2) - magnet.x) * part;
      magnet.y += (limit(dy * 0.3) - magnet.y) * part;
      magnet.vx = magnet.vy = 0;
    } else {
      for (let n = 0; n < steps; n += 1) {
        magnet.vx = (magnet.vx - magnet.x * 0.09) * 0.84;
        magnet.vy = (magnet.vy - magnet.y * 0.09) * 0.84;
        magnet.x += magnet.vx;
        magnet.y += magnet.vy;
      }
      if (Math.hypot(magnet.x, magnet.y, magnet.vx, magnet.vy) < 0.05) magnet.x = magnet.y = magnet.vx = magnet.vy = 0;
    }
    element.style.translate = `${magnet.x}px ${magnet.y}px`;
    if (icon) icon.style.translate = `${magnet.x * 0.28}px ${magnet.y * 0.28}px`;
  };

  let rest = 0;
  const tick = (now) => {
    const time = Math.min(60, now - before);
    before = now;
    rest += time * 0.06;
    const steps = Math.floor(rest);
    rest -= steps;
    const part = (amount) => 1 - (1 - amount) ** (time * 0.06);
    const reaches = magnets.map(reach);
    const closest = Math.min(46, ...reaches.map(({ gap }) => gap));
    reaches.forEach((item) => lean(item, item.gap === closest && closest < 46, steps, part(0.18)));
    if (locked && !locked.getClientRects().length) aim(document.elementFromPoint(point.x, point.y));
    const rect = locked?.getBoundingClientRect();
    const goal = rect
      ? { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2, w: rect.width + 18, h: rect.height + 18 }
      : { x: point.x, y: point.y, w: 38, h: 38 };
    if (point.down) {
      goal.w -= 10;
      goal.h -= 10;
    }
    Object.keys(goal).forEach((key) => (box[key] += (goal[key] - box[key]) * part(0.26)));
    frame.style.cssText = `width:${box.w}px;height:${box.h}px;transform:translate(${box.x - box.w / 2}px,${box.y - box.h / 2}px)`;
    dot.style.transform = `translate(${point.x - 4}px,${point.y - 4}px)`;
    requestAnimationFrame(tick);
  };
  const aim = (target) => {
    locked = target?.closest?.("a,button,.logo") ?? null;
    cursor.classList.toggle("locked", !!locked);
  };

  addEventListener("pointermove", (event) => {
    if (event.pointerType === "touch") return;
    if (!point.seen) Object.assign(box, { x: event.clientX, y: event.clientY });
    Object.assign(point, { x: event.clientX, y: event.clientY, seen: true });
    cursor.style.opacity = 1;
    aim(event.target);
  });
  addEventListener("pointerdown", () => (point.down = true));
  ["pointerup", "pointercancel"].forEach((name) => addEventListener(name, () => (point.down = false)));
  document.documentElement.addEventListener("pointerleave", () => {
    cursor.style.opacity = 0;
    Object.assign(point, { x: -999, y: -999, seen: false });
    aim(null);
  });
  requestAnimationFrame(tick);
};

if (mouse && !calm) startCursor();