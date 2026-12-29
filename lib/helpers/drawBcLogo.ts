import { BC_PATH, BC_STROKE, BRAND_INK } from "@/types/brand";

const WHITE = "#ffffff";
export type BcLogoVariant = "light" | "dark";
type BcLogoOptions = {
  cx: number;
  cy: number;
  size: number;
  variant?: BcLogoVariant;
};
export const drawBcLogo = (ctx: CanvasRenderingContext2D, { cx, cy, size, variant = "light" }: BcLogoOptions) => {
  ctx.save();
  ctx.translate(cx - size / 2, cy - size / 2);
  ctx.scale(size / 100, size / 100);
  ctx.strokeStyle = variant === "dark" ? WHITE : BRAND_INK;
  ctx.lineWidth = BC_STROKE;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.stroke(new Path2D(BC_PATH));
  ctx.restore();
};