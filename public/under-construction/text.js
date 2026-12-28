const textMotion = !matchMedia("(prefers-reduced-motion: reduce)").matches;
const heading = document.querySelector("h1");
const paragraph = document.querySelector(".text");
const spring = "cubic-bezier(.25,1.5,.4,1)";
const around = (limit) => (Math.random() * 2 - 1) * limit;

// Wraps every piece of text into its own element and returns the pieces in reading order
const splitText = (element, pattern, name) => {
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) if (walker.currentNode.textContent.trim()) nodes.push(walker.currentNode);
  return nodes.flatMap((node) => {
    const pieces = [];
    const parts = node.textContent.split(pattern).filter(Boolean).map((part) => {
      if (part === " " || part === "\n") return " ";
      const piece = document.createElement("span");
      piece.className = name;
      piece.textContent = part;
      pieces.push(piece);
      return piece;
    });
    node.replaceWith(...parts);
    return pieces;
  });
};

const enter = (element, from, duration, delay, easing) =>
  element.animate(
    [{ transform: from, opacity: 0 }, { opacity: 1, offset: 0.3 }, { transform: "none", opacity: 1 }],
    { duration, delay, easing, fill: "backwards" }
  );

// A letter jumps when the pointer or a finger touches it
const jump = (letter) => {
  if (letter.dataset.jumps) return;
  letter.dataset.jumps = "1";
  letter.animate(
    [
      { translate: "0 0", rotate: "0deg" },
      { translate: "0 -.22em", rotate: `${around(14)}deg`, offset: 0.35 },
      { translate: "0 .03em", rotate: "0deg", offset: 0.7 },
      { translate: "0 0", rotate: "0deg" },
    ],
    { duration: 560, easing: "cubic-bezier(.3,.6,.3,1)" }
  ).onfinish = () => delete letter.dataset.jumps;
};

if (textMotion) {
  // The name arrives while the mark is being drawn, cursor.js has already split it into letters
  document.querySelectorAll(".letters i").forEach((letter, n) =>
    enter(letter, `translateY(.8em) rotate(${around(30)}deg) scale(.4)`, 620, 220 + n * 55, spring)
  );
  document.querySelectorAll(".small-letters i").forEach((letter, n) => enter(letter, "translateX(-.9em) scale(.7)", 520, 820 + n * 55, spring));
  heading.setAttribute("aria-label", heading.innerText.replace(/\s+/g, " ").trim());
  const letters = splitText(heading, /(\s|)/, "letter");
  letters.forEach((letter, n) => {
    enter(letter, `translateY(.9em) rotate(${around(28)}deg) scale(.6)`, 640, 60 + n * 30, spring);
    letter.addEventListener("pointerenter", () => jump(letter));
  });
  splitText(paragraph, /( )/, "word").forEach((word, n) => enter(word, "translateY(.8em)", 460, 260 + n * 26, "cubic-bezier(.2,.8,.3,1)"));
  document.querySelectorAll("#copy,.actions .btn").forEach((item, n) => enter(item, "translateY(34px) rotate(3deg)", 560, 320 + n * 90, spring));
  document.querySelectorAll("footer p").forEach((item, n) => enter(item, "translateY(16px)", 460, 620 + n * 90, "cubic-bezier(.2,.8,.3,1)"));
}

// All intro animations of the three scripts wait in their first frame until the page is on screen
if (textMotion) {
  const intro = document.getAnimations();
  intro.forEach((animation) => animation.pause());
  whenSeen(() => intro.forEach((animation) => animation.play()));
}