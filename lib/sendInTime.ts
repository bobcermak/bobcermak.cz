import { formFailed, type FormState } from "@/types/formState";

const WAIT_MS = 20_000;
// A lost connection or a silent server counts as a failure, so the form keeps its data
export const sendInTime = async (send: () => Promise<FormState>, failed: string): Promise<FormState> => {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const late = new Promise<FormState>((resolve) => (timer = setTimeout(() => resolve(formFailed("send", failed)), WAIT_MS)));
  try {
    return await Promise.race([send(), late]);
  } catch {
    return formFailed("send", failed);
  } finally {
    clearTimeout(timer);
  }
};