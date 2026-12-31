"use client";

import { useRef, type ComponentPropsWithoutRef, type FC } from "react";
import { useGSAP } from "@gsap/react";
import { SCENES, type SceneName } from "@/lib/motion/scenes";

type SceneSectionProps = ComponentPropsWithoutRef<"section"> & { scene: SceneName };
const SceneSection: FC<SceneSectionProps> = ({ scene, ...rest }) => {
  const ref = useRef<HTMLElement>(null);

  useGSAP(() => {
    if (ref.current) return SCENES[scene](ref.current) ?? undefined;
  }, [scene]);
  return <section ref={ref} {...rest}/>;
};
export default SceneSection;