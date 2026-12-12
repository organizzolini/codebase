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
});
