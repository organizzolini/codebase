import { z } from "zod";

// ♟️ Constants

/** The directions a sort level orders in. */
export const SORT_DIRECTIONS = ["asc", "desc"] as const;

/** What a sort level may order by: tag order, name, count, time, duration, tag or metric. */
export const SORT_KEYS = [
  "count",
  "duration",
  "end",
  "first",
  "metric",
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

/** Prefix of a tag root's field id. */
export const TAG_ROOT_PREFIX = "tag:";

/** The tags a false isSortable flag keeps out of sorts. */
export const UNSORTABLE_TAGS_SQL = `
  select id
  from tags
  where not is_sortable
`;

/** One sort level as a query gives it. */
export const sortLevelSchema = z.object({
  direction: z.enum(SORT_DIRECTIONS).nullish(),
  key: z.enum(SORT_KEYS),
  metric: z.string().nullish(),
  tag: z.string().nullish(),
});
