import { z } from "zod";

import type { EventGroupLevel } from "./grouping.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** Prefix of a tag root's field id. */
export const TAG_PREFIX = "tag:";

/** The field that groups by the tags of every root, at a depth. */
export const ALL_TAGS_FIELD = "tag:*";

/** What the "No ..." group of the all-tags field is named after. */
export const DEFAULT_GROUP_LABEL = "Tags";

/** The prefix that makes a derived field read an event's end, not its start. */
export const END_FIELD_PREFIX = "end_";

/** The prefix of the fields that group by every period covered. */
export const DURING_FIELD_PREFIX = "during_";

/** Legacy hyphenated end prefix accepted alongside `end_`. */
export const LEGACY_END_FIELD_PREFIX = "end-";

/** Legacy hyphenated during prefix accepted alongside `during_`. */
export const LEGACY_DURING_FIELD_PREFIX = "during-";

/** The periods a During field groups by, one key each. */
export const COVERED_PERIODS = ["day", "month", "week", "year"] as const;

/** Milliseconds in a day, for stepping through local days in UTC. */
export const MILLISECONDS_PER_DAY = 86_400_000;

/** Days in a week, the step of the week period. */
export const DAYS_PER_WEEK = 7;

/** The column that names a group, and so counts the group itself. */
export const NAME_COLUMN_ID = "name";

/** Columns that number an event's place, not show its value. */
export const POSITION_COLUMN_IDS: readonly string[] = ["group", "number"];

/** The column of an event's start time. */
export const START_COLUMN_ID = "start";

/** The column of an event's end time. */
export const END_COLUMN_ID = "end";

/** The column of an event's duration in minutes. */
export const DURATION_COLUMN_ID = "duration";

/** Joins the names along a tag's path. */
export const TAG_PATH_SEPARATOR = " / ";

/** Hours on a twelve-hour clock. */
export const HOURS_PER_HALF_DAY = 12;

/** The weekdays from Sunday, the numbering of the weekday keys. */
export const WEEKDAY_NAMES: readonly string[] = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

/** Where events with no value at a level sort: last. */
export const NO_GROUP_RANK = "￿";

/** Most levels a grouping nests, not counting the color level. */
export const MAXIMUM_GROUP_LEVELS = 16;

/**
 * The deepest a tag grouping may reach beneath its root.
 */
export const MAXIMUM_GROUP_DEPTH = 16;

/** Most tags one level may pick; keeps queries bounded. */
export const MAXIMUM_GROUP_TAGS = 256;

/** Longest allowed field id, after its tag prefix. */
export const MAXIMUM_GROUP_FIELD_LENGTH = 64;

/** Ids of start, end or duration fields; a bare period is the start's. */
export const CALENDAR_GROUP_IDS = [
  "year",
  "month",
  "week",
  "day",
  "weekday",
  "hour",
  "end_year",
  "end_month",
  "end_week",
  "end_day",
  "end_weekday",
  "end_hour",
  "during_year",
  "during_month",
  "during_week",
  "during_day",
  "duration",
] as const;

/** Validates one grouping level from GraphQL, with optional nulls. */
export const eventGroupLevelSchema: z.ZodType<EventGroupLevel> = z.object({
  depth: z
    .number()
    .int()
    .min(1)
    .max(MAXIMUM_GROUP_DEPTH)
    .nullish()
    .transform((depth) => depth ?? undefined),
  field: z.string().max(MAXIMUM_GROUP_FIELD_LENGTH),
  parent: z
    .string()
    .nullish()
    .transform((parent) => parent ?? undefined),
  tags: z
    .array(z.string())
    .max(MAXIMUM_GROUP_TAGS)
    .nullish()
    .transform((tags) => tags ?? []),
});

/** Validates a grouping from GraphQL, with at most the maximum levels. */
export const eventGroupingSchema = z.object({
  colorBy: eventGroupLevelSchema
    .nullish()
    .transform((level) => level ?? undefined),
  levels: eventGroupLevelSchema
    .array()
    .max(MAXIMUM_GROUP_LEVELS)
    .nullish()
    .transform((levels) => levels ?? []),
});
