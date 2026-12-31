import { isProduction } from "./env";

export type Sample = { sample?: boolean };
export const isShown = (record: Sample) => !record.sample || !isProduction();
export const shown = <T extends Sample>(records: T[]) => records.filter(isShown);