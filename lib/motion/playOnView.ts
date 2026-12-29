import { motionAllowed } from "./setup";

type Drawing = { element: Element; threshold: number; keyframes: Keyframe[]; timing: KeyframeAnimationOptions };
// Holds the drawing at its first frame and plays it once when enough of the trigger is on the screen
export const playOnView = (trigger: Element, { element, threshold, keyframes, timing }: Drawing) => {
  if (!motionAllowed()) return () => {};
  const animation = element.animate(keyframes, { ...timing, fill: "backwards" });
  animation.pause();
  const observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      if (motionAllowed()) animation.play();
      else animation.cancel();
    },
    { threshold }
  );
  observer.observe(trigger);
  return () => {
    observer.disconnect();
    animation.cancel();
  };
};