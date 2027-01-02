const WAIT_MS = 20_000;
type Failure = { status: "failed"; kind: "send"; message: string };
// A lost connection or a silent server counts as a failure, so the form keeps its data
export const sendInTime = async <State>(send: () => Promise<State>, message: string): Promise<State | Failure> => {
  const failure: Failure = { status: "failed", kind: "send", message };
  let timer: ReturnType<typeof setTimeout> | undefined;
  const late = new Promise<Failure>((resolve) => (timer = setTimeout(() => resolve(failure), WAIT_MS)));
  try {
    return await Promise.race([send(), late]);
  } catch {
    return failure;
  } finally {
    clearTimeout(timer);
  }
};