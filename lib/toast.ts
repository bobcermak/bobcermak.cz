export type ToastMessage = { id: number; text: string };

const listeners = new Set<(message: ToastMessage) => void>();
let lastId = 0;
export const showToast = (text: string) => {
  lastId += 1;
  listeners.forEach((listener) => listener({ id: lastId, text }));
};
export const onToast = (listener: (message: ToastMessage) => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};