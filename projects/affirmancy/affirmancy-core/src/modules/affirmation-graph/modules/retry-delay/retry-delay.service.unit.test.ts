import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { RetryDelayService } from "./retry-delay.service";

describe(RetryDelayService, () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(RetryDelayService);

    expect(instance).toBeInstanceOf(RetryDelayService);
  });

  it("doubles from one second to a ten second ceiling, as tenacity does", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(RetryDelayService);

    for (const [failedAttempts, delay] of [
      [1, 1000],
      [2, 2000],
      [3, 4000],
      [4, 8000],
      [5, 10_000],
      [9, 10_000],
    ] as const) {
      let finished = false;
      const waiting = instance.wait(failedAttempts).then(() => {
        finished = true;
      });

      await vi.advanceTimersByTimeAsync(delay - 1);

      expect(finished).toBe(false);

      await vi.advanceTimersByTimeAsync(1);
      await waiting;

      expect(finished).toBe(true);
    }
  });
});
