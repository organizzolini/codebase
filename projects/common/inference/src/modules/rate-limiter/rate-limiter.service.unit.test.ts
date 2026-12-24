import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  DailyQuotaExhaustedError,
  MILLISECONDS_PER_DAY,
  MILLISECONDS_PER_MINUTE,
  RATE_LIMIT_REQUESTS_PER_DAY,
  RATE_LIMIT_REQUESTS_PER_MINUTE,
} from "./rate-limiter.constants";
import { RateLimiterService } from "./rate-limiter.service";

describe(RateLimiterService, () => {
  let service: RateLimiterService;

  beforeEach(async () => {
    vi.useFakeTimers();
    ({ instance: service } = await buildTestingModule(RateLimiterService));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(RateLimiterService);

    expect(instance).toBeInstanceOf(RateLimiterService);
  });

  it("serves a full minute of requests without waiting", async () => {
    expect.hasAssertions();

    await Promise.all(
      Array.from({ length: RATE_LIMIT_REQUESTS_PER_MINUTE }, async () =>
        service.acquire(),
      ),
    );

    expect(vi.getTimerCount()).toBe(0);
  });

  it("makes the next request wait for a token to refill", async () => {
    expect.hasAssertions();

    await Promise.all(
      Array.from({ length: RATE_LIMIT_REQUESTS_PER_MINUTE }, async () =>
        service.acquire(),
      ),
    );
    let granted = false;
    const pending = service.acquire().then(() => {
      granted = true;
    });

    await vi.advanceTimersByTimeAsync(
      MILLISECONDS_PER_MINUTE / RATE_LIMIT_REQUESTS_PER_MINUTE - 1,
    );

    expect(granted).toBe(false);

    await vi.advanceTimersByTimeAsync(1);
    await pending;

    expect(granted).toBe(true);
  });

  it("throws once the day's requests are spent, then recovers after a day", async () => {
    expect.hasAssertions();

    for (let count = 0; count < RATE_LIMIT_REQUESTS_PER_DAY; count += 1) {
      await service.acquire();
      // Spread requests so the minute bucket never blocks.
      await vi.advanceTimersByTimeAsync(
        MILLISECONDS_PER_MINUTE / RATE_LIMIT_REQUESTS_PER_MINUTE,
      );
    }

    await expect(service.acquire()).rejects.toBeInstanceOf(
      DailyQuotaExhaustedError,
    );

    await vi.advanceTimersByTimeAsync(MILLISECONDS_PER_DAY);

    await expect(service.acquire()).resolves.toBeUndefined();
  });

  it("refuses a caller that gave up at once, spending no token on it", async () => {
    expect.hasAssertions();

    await Promise.all(
      Array.from({ length: RATE_LIMIT_REQUESTS_PER_MINUTE }, async () =>
        service.acquire(),
      ),
    );
    const controller = new AbortController();
    const waiting = service.acquire();
    const abandoned = service.acquire(controller.signal);
    controller.abort(new Error("gave up"));

    // No timer has run: the refusal does not wait for the caller ahead.
    await expect(abandoned).rejects.toThrow("gave up");

    let granted = false;
    const next = service.acquire().then(() => {
      granted = true;
    });
    const refill = MILLISECONDS_PER_MINUTE / RATE_LIMIT_REQUESTS_PER_MINUTE;

    // The live callers ahead and behind take the next two tokens.
    await vi.advanceTimersByTimeAsync(refill * 2);
    await Promise.all([waiting, next]);

    expect(granted).toBe(true);
  });

  it("spends no token on a caller that gave up before asking", async () => {
    expect.hasAssertions();

    await expect(
      service.acquire(AbortSignal.abort(new Error("gave up"))),
    ).rejects.toThrow("gave up");
    await Promise.all(
      Array.from({ length: RATE_LIMIT_REQUESTS_PER_MINUTE }, async () =>
        service.acquire(),
      ),
    );

    expect(vi.getTimerCount()).toBe(0);
  });
});
