import { afterEach, describe, expect, it, vi } from "vitest";
import { startDeadline } from "@/lib/deadline";

afterEach(() => vi.restoreAllMocks());

describe("AC-002.6 shared deadline", () => {
  it("gives a call its own limit, then only what is left, then nothing", () => {
    const now = vi.spyOn(Date, "now").mockReturnValue(1000);
    const timeout = vi.spyOn(AbortSignal, "timeout");
    const deadline = startDeadline(14_000);
    deadline(4000);
    now.mockReturnValue(1000 + 12_500);
    deadline(4000);
    now.mockReturnValue(1000 + 20_000);
    deadline(4000);
    expect(timeout.mock.calls).toEqual([[4000], [1500], [0]]);
  });
});