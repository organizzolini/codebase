import { z } from "zod";

import type { EventGroupFacet } from "./grouping.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** Prefix of an attribute root's field id. */
export const ATTRIBUTE_PREFIX = "attribute:";

/** The group of events matching no group at a facet. */
export const OTHER_GROUP_LABEL = "Other";

/** The prefix that makes a derived field read an event's end, not its start. */
export const END_FIELD_PREFIX = "end-";

/** Writes a date group's heading; kept, as each takes long to make. */
export const DATE_HEADINGS = {
  day: new Intl.DateTimeFormat("en-US", {
    day: "numeric",
    month: "long",
    timeZone: "UTC",
    weekday: "long",
    year: "numeric",
  }),
  month: new Intl.DateTimeFormat("en-US", {
    month: "long",
    timeZone: "UTC",
    year: "numeric",
  }),
  week: new Intl.DateTimeFormat("en-US", {
    day: "numeric",
    month: "long",
    timeZone: "UTC",
    year: "numeric",
  }),
};

/** Hours on a twelve-hour clock. */
export const HOURS_PER_HALF_DAY = 12;

/** Where events with no value at a facet sort: last. */
export const NO_GROUP_RANK = "￿";

/** Most facets a grouping nests. */
export const MAXIMUM_GROUP_FACETS = 16;

/** Most attributes one facet may pick; keeps queries bounded. */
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
  "end-day",
  "end-week",
  "end-month",
  "end-year",
  "end-decade",
  "end-century",
  "end-weekday",
  "end-hour",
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

/** Validates one grouping facet from GraphQL, with optional nulls. */
export const eventGroupFacetSchema: z.ZodType<EventGroupFacet> = z.object({
  attributes: z
    .array(z.string())
    .max(MAXIMUM_GROUP_ATTRIBUTES)
    .nullish()
    .transform((attributes) => attributes ?? []),
  field: z.string().max(MAXIMUM_GROUP_FIELD_LENGTH),
});

/** Validates a grouping from GraphQL, with at most the maximum facets. */
export const eventGroupingSchema = z.object({
  facets: eventGroupFacetSchema
    .array()
    .max(MAXIMUM_GROUP_FACETS)
    .nullish()
    .transform((facets) => facets ?? []),
});
