import { Injectable } from "@nestjs/common";

import {
  DailyQuotaExhaustedError,
  MILLISECONDS_PER_DAY,
  MILLISECONDS_PER_MINUTE,
  RATE_LIMIT_REQUESTS_PER_DAY,
  RATE_LIMIT_REQUESTS_PER_MINUTE,
} from "./rate-limiter.constants";

/**
 * A token bucket at the free-model bounds: it makes callers wait for a free
 * slot each minute and throws once the day's requests are spent.
 */
@Injectable()
export class RateLimiterService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  private queue: Promise<void> = Promise.resolve();

  private refilledAt = Date.now();

  private requestTimes: number[] = [];

  private tokens: number = RATE_LIMIT_REQUESTS_PER_MINUTE;

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Rejects with the signal's reason once it aborts. */
  private async abandonment(signal: AbortSignal): Promise<void> {
    await new Promise((resolve) => {
      signal.addEventListener("abort", resolve, { once: true });
    });
    signal.throwIfAborted();
  }

  /** Tops the bucket up for the time since the last refill. */
  private refill(): void {
    const now = Date.now();

    this.tokens = Math.min(
      RATE_LIMIT_REQUESTS_PER_MINUTE,
      this.tokens +
        ((now - this.refilledAt) * RATE_LIMIT_REQUESTS_PER_MINUTE) /
          MILLISECONDS_PER_MINUTE,
    );
    this.refilledAt = now;
  }

  /** Waits for the caller before and for a free token, then spends it and records the request. */
  private async take(
    previous: Promise<void>,
    signal: AbortSignal | undefined,
  ): Promise<void> {
    await previous;
    signal?.throwIfAborted();
    this.refill();

    const dayStart = Date.now() - MILLISECONDS_PER_DAY;

    this.requestTimes = this.requestTimes.filter((time) => time > dayStart);

    if (this.requestTimes.length >= RATE_LIMIT_REQUESTS_PER_DAY) {
      throw new DailyQuotaExhaustedError(RATE_LIMIT_REQUESTS_PER_DAY);
    }

    while (this.tokens < 1) {
      const wait = Math.ceil(
        ((1 - this.tokens) * MILLISECONDS_PER_MINUTE) /
          RATE_LIMIT_REQUESTS_PER_MINUTE,
      );
      // `acquire` frees an aborted caller at once; its turn ends after this wait.
      await new Promise((resolve) => {
        setTimeout(resolve, wait);
      });
      signal?.throwIfAborted();
      this.refill();
    }

    this.tokens -= 1;
    this.requestTimes.push(Date.now());
  }

  // 🌎 Public Methods

  /** Resolves when a request may go out, in order; an aborted caller spends nothing. */
  async acquire(signal?: AbortSignal): Promise<void> {
    signal?.throwIfAborted();

    const turn = this.take(this.queue, signal);

    this.queue = turn.catch(() => {});

    return signal ? Promise.race([turn, this.abandonment(signal)]) : turn;
  }
}
