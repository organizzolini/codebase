import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { pause } from "./rate-limiter.utilities";

describe("rate-limiter.utilities", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe(pause, () => {
    it("waits out the delay", async () => {
      expect.hasAssertions();

      const waited = vi.fn<() => void>();
      const waiting = pause(1000, undefined).then(waited);

      await vi.advanceTimersByTimeAsync(999);

      expect(waited).not.toHaveBeenCalled();

      await vi.advanceTimersByTimeAsync(1);
      await waiting;

      expect(waited).toHaveBeenCalledTimes(1);
    });

    it("ends early, leaving no timer, when the signal aborts", async () => {
      expect.hasAssertions();

      const controller = new AbortController();
      const waiting = pause(1000, controller.signal);
      controller.abort();

      await expect(waiting).resolves.toBeUndefined();
      expect(vi.getTimerCount()).toBe(0);
    });
  });
});
