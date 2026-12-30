export const HERO_LEAD = "Weby, systémy, AI, aplikace a\u00a0grafika. Od prvního návrhu až po péči po\u00a0spuštění.";
export const HERO_CALL = "Nezávazný 20min hovor";
export const HERO_CALL_SHORT = "20min hovor";
export const HERO_GRID = [
  "grid grid-cols-[var(--title,max-content)_minmax(0,1fr)] grid-rows-[58px_minmax(calc(100vh-290px),auto)_auto_auto]",
  "gap-x-[clamp(20px,2.6vw,54px)] px-side pt-4.5 pb-[clamp(110px,11vw,170px)] font-text tracking-normal",
  "[--drawing:min(calc(var(--text-hero)*3.7),calc(100vh-290px))]",
  "max-mid:grid-cols-[minmax(0,1fr)] max-mid:grid-rows-[58px_auto_auto_minmax(210px,calc(100svh-440px))_auto] max-mid:gap-x-0 max-mid:pb-24",
].join(" ");
export const HERO_TITLE = [
  "row-start-2 self-center py-6.5 font-heading text-hero/[1.2] font-semibold tracking-[-0.032em] whitespace-nowrap",
  "max-mid:pt-[clamp(18px,4vh,40px)] max-mid:pb-0 max-mid:text-hero/[1.16]",
].join(" ");
export const HERO_DRAWING = [
  "col-start-2 row-start-2 h-(--drawing) w-[calc(var(--drawing)*1.4)] self-center justify-self-start",
  "max-mid:col-start-1 max-mid:row-start-4 max-mid:mt-6.5 max-mid:aspect-[1.4] max-mid:h-[calc(100%-26px)] max-mid:w-auto max-mid:self-start",
].join(" ");
export const HERO_FOOT = "col-span-full row-start-3 flex items-center justify-between gap-x-12.5 gap-y-6 max-mid:block max-mid:pt-3.5";
export const HERO_LEAD_TEXT = "max-w-[29em] text-[21px]/[1.4] font-medium max-mid:mb-4 max-mid:max-w-[22em] max-mid:text-[18px]/[1.4]";
export const HERO_ACTIONS = "flex flex-none flex-wrap gap-2.5";
export const HERO_SERVICES = [
  "col-span-full row-start-4 mt-7.5 grid grid-cols-[repeat(3,max-content)] justify-between gap-y-[clamp(4px,0.8vw,16px)] border-t-3 pt-[clamp(20px,2.4vw,38px)]",
  "max-mid:row-start-5 max-mid:-mt-0.5 max-mid:grid-cols-[repeat(2,minmax(0,max-content))] max-mid:gap-x-3.5 max-mid:gap-y-0.5 max-mid:pt-4.5",
].join(" ");
export const HERO_SERVICE = [
  "inline-flex min-h-15.5 items-center gap-5 text-[clamp(18px,1.55vw,24px)]/[1.5] font-semibold",
  "max-mid:min-h-14 max-mid:gap-2.25 max-mid:text-[15.5px]/[1.2] max-mid:tracking-[-0.01em]",
].join(" ");
export const HERO_SERVICE_ICON = "size-10.5 flex-none overflow-visible max-mid:size-6.75";