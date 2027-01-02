// The line of the mark runs up the stem and back over itself, the hidden way back is skipped so the drawing never stands still
export const STEM_TOP = 0.5;
export const STEM_END = 0.6511;
export const STEM_BOTTOM = 1 - STEM_END;
const SEEN = 1 - (STEM_END - STEM_TOP);
const dash = (strokeDashoffset: number, offset?: number): Keyframe => ({ strokeDasharray: "1 2", strokeDashoffset, ...(offset !== undefined && { offset }) });
export const MARK_DRAWN: Keyframe[] = [dash(1), dash(1 - STEM_TOP, STEM_TOP / SEEN), dash(1 - STEM_END, STEM_TOP / SEEN), dash(0)];
export const MARK_WIPED: Keyframe[] = [dash(0), dash(STEM_END - 1, (1 - STEM_END) / SEEN), dash(-STEM_TOP, (1 - STEM_END) / SEEN), dash(-1)];