import type { CalendarEventRecord } from "../../../../../../../../events-api.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** Maximum number of calendar days retained in `DAY_ASPECT_EVENTS_CACHE`. */
export const MAXIMUM_CACHED_ASPECT_DAYS = 32;

/** Cooldown in milliseconds before retrying a failed day aspect query. */
export const FAILED_DAY_RETRY_MILLISECONDS = 30_000;

/** LRU-bounded cached aspect event lists keyed by local calendar day (`YYYY-MM-DD`). */
export const DAY_ASPECT_EVENTS_CACHE = new Map<string, CalendarEventRecord[]>();

/** Failure timestamps preventing request storms when a day query errors. */
export const FAILED_DAY_READS = new Map<string, number>();

/** Deduplicated in-flight day aspect queries keyed by local day. */
export const IN_FLIGHT_DAY_READS = new Map<
  string,
  Promise<CalendarEventRecord[]>
>();
