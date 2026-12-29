let listener: (() => void) | null = null;
export const onPageDrawn = (next: () => void) => {
  listener = next;
  return () => {
    if (listener === next) listener = null;
  };
};
export const reportPageDrawn = () => listener?.();