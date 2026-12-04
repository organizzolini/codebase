// ♟️ Constants

/** Rows written or removed per statement, far below Postgres's bind limit. */
export const FACTS_CHUNK_SIZE = 2000;

/** The slug of the group of one local day's filters. */
export const FACTS_DAY_GROUP = "day";

/** The slug of the group of one tag's filters. */
export const FACTS_TAG_GROUP = "tag";

/** What one cell of events measures, by the slug of each measure; a zero or a missing value has no row. */
export const FACTS_MEASURE_SLUGS = [
  "events",
  "perfective-events",
  "progressive-events",
  "duration",
  "first-start",
  "last-start",
] as const;

/** Milliseconds in one minute. */
export const MILLISECONDS_PER_MINUTE = 60_000;
