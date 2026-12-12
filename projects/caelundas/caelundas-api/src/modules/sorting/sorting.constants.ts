import { z } from "zod";

// 🔐 Private Constants

// 🔑 Public Constants

/** The directions a sort level orders in. */
export const SORT_DIRECTIONS = ["asc", "desc"] as const;

/** What a sort level names in a query: a tag, or a metric by its slug. */
export const SORT_KEYS = ["metric", "tag"] as const;

/** Metric slugs a sort on events and groups reads as what it orders by; the catalog's own `duration` metric, the total, agrees with its reading. */
export const RESERVED_METRIC_SLUGS = [
  "count",
  "duration",
  "end",
  "name",
  "start",
] as const;

/** What a validated level orders by: a tag's order, a group's own tag order, or the name, count, time or duration a reserved metric slug reads as. */
export const SORT_LEVEL_KEYS = [
  "count",
  "duration",
  "end",
  "name",
  "order",
  "start",
  "tag",
] as const;

/** What a direction multiplies a comparison by. */
export const SORT_SIGNS = { asc: 1, desc: -1 } as const;

/** The keys that order the events inside a group, as against the groups. */
export const EVENT_SORT_KEYS: ReadonlySet<string> = new Set([
  "duration",
  "end",
  "name",
  "start",
  "tag",
]);

/** Where an event or group with no tag beneath the sort's tag falls: last. */
export const NO_PLACE = Number.MAX_SAFE_INTEGER;

/** One sort level as a query gives it. */
export const sortLevelSchema = z.object({
  direction: z.enum(SORT_DIRECTIONS).nullish(),
  key: z.enum(SORT_KEYS),
  metric: z.string().nullish(),
  tag: z.string().nullish(),
});
