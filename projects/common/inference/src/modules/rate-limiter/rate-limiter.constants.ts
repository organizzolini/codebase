// 🔐 Private Constants

// 🔑 Public Constants

/** Requests a minute the free-model tier allows. */
export const RATE_LIMIT_REQUESTS_PER_MINUTE = 20;

/** Requests a day the free-model tier allows once credit is bought. */
export const RATE_LIMIT_REQUESTS_PER_DAY = 1000;

/** Milliseconds in a minute. */
export const MILLISECONDS_PER_MINUTE = 60_000;

/** Milliseconds in a day. */
export const MILLISECONDS_PER_DAY = 86_400_000;

/** The daily quota is spent, so waiting would outlast the run. */
export class DailyQuotaExhaustedError extends Error {
  constructor(limit: number) {
    super(`The daily limit of ${String(limit)} requests is spent`);
    this.name = "DailyQuotaExhaustedError";
  }
}
