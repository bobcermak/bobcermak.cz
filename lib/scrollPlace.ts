let keptPath: string | null = null;
export const keepPlace = (path: string) => {
  keptPath = path;
};
// Says once whether somebody else already decides where this page starts
export const takeKeptPlace = (path: string) => {
  const kept = keptPath === path;
  keptPath = null;
  return kept;
};