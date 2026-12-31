import type { Picture, ShowcaseProject } from "@/types/projects";
import type { PictureFit } from "@/lib/motion/scribble";

export type Preview = { picture: Picture; paper: string; fit: PictureFit };
export const previewOf = ({ picture, paper }: ShowcaseProject): Preview => ({ picture, paper, fit: picture.fills ? "fill" : "whole" });
export const previewProps = ({ picture, paper, fit }: Preview) => ({ "data-preview": picture.src, "data-paper": paper, "data-fit": fit });