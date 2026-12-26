import { z } from "zod";

import type { EventGroupLevel } from "./grouping.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** Prefix of an attribute root's field id. */
export const ATTRIBUTE_PREFIX = "attribute:";

/** The field that groups by attributes of several fields, or by time keys. */
export const ALL_ATTRIBUTES_FIELD = "attribute:*";

/** The group of events matching no group at a level. */
export const OTHER_GROUP_LABEL = "Other";

/** The prefix that makes a derived field read an event's end, not its start. */
export const END_FIELD_PREFIX = "end_";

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

/** Most levels a grouping nests. */
export const MAXIMUM_GROUP_LEVELS = 16;

/** Most attributes one level may pick; keeps queries bounded. */
export const MAXIMUM_GROUP_ATTRIBUTES = 256;

/** Longest allowed field id, after its attribute prefix. */
export const MAXIMUM_GROUP_FIELD_LENGTH = 64;

/** Ids of start and end fields; a bare period is the start's. */
export const CALENDAR_GROUP_IDS = [
  "day",
  "week",
  "month",
  "year",
  "decade",
  "century",
  "weekday",
  "hour",
  "end_day",
  "end_week",
  "end_month",
  "end_year",
  "end_decade",
  "end_century",
  "end_weekday",
  "end_hour",
] as const;

/** The steps a bare `start` or `end` names, which neither groups by itself. */
export const EDGE_STEPS: ReadonlyMap<string, string> = new Map(
  [
    ["start", ""],
    ["end", END_FIELD_PREFIX],
  ].map(([edge = "", prefix = ""]) => [
    edge,
    CALENDAR_GROUP_IDS.filter(
      (id) => id.startsWith(END_FIELD_PREFIX) === (prefix !== ""),
    ).join(", "),
  ]),
);

/** Validates one grouping level from GraphQL, with optional nulls. */
export const eventGroupLevelSchema: z.ZodType<EventGroupLevel> = z.object({
  attributes: z
    .array(z.string())
    .max(MAXIMUM_GROUP_ATTRIBUTES)
    .nullish()
    .transform((attributes) => attributes ?? []),
  field: z.string().max(MAXIMUM_GROUP_FIELD_LENGTH),
});

/** Validates a grouping from GraphQL, with at most the maximum levels. */
export const eventGroupingSchema = z.object({
  levels: eventGroupLevelSchema
    .array()
    .max(MAXIMUM_GROUP_LEVELS)
    .nullish()
    .transform((levels) => levels ?? []),
});
