import { z } from "zod";

import type { CalendarEventsResultFieldsFragment } from "../../graphql/generated/operations";
import type { QueryOperator } from "@codebase/presentation";

// 🔐 Private Constants

// 🔑 Public Constants

/** Joins an attribute key's field and value slugs. */
export const PATH_SEPARATOR = "_";

/** Separates a field's name from its value's where a person reads them. */
export const NAME_SEPARATOR = " / ";

/** An open start: a day before any event. */
export const OPEN_START = new Date("1001-01-01T00:00:00.000Z");

/** An open end: a day after any event, comparable as text. */
export const OPEN_END = new Date("9998-12-31T00:00:00.000Z");

/** How every text writes an open edge or length. */
export const OPEN_EDGE_LABEL = "∞";

/** The open edges' times, which no text shows. */
export const OPEN_EDGE_TIMES: ReadonlySet<number> = new Set([
  OPEN_END.getTime(),
  OPEN_START.getTime(),
]);

/**
 * The API's default GraphQL URL, when the build variable is unset.
 */
export const DEFAULT_CAELUNDAS_API_URL = "http://localhost:6173/graphql";

/** How long the query client keeps a read nothing uses. */
export const KEPT_READ_MILLISECONDS = 30 * 60_000;

/** How often a read that may pass is sent again. */
export const MAXIMUM_RETRIES = 2;

/** The statuses a gateway answers while the API is down or restarting. */
export const UNAVAILABLE_STATUSES: ReadonlySet<number> = new Set([
  502, 503, 504,
]);

/**
 * Reads a response's data and first error, neither when not GraphQL.
 */
export const responseSchema = z
  .string()
  .transform((text, context): unknown => {
    try {
      return JSON.parse(text);
    } catch {
      context.addIssue("Not JSON");

      return z.NEVER;
    }
  })
  .pipe(
    z.object({
      data: z.unknown().optional(),
      errors: z.array(z.object({ message: z.string() })).optional(),
    }),
  )
  .transform(({ data, errors }) => ({ data, message: errors?.[0]?.message }))
  .catch({ data: undefined, message: undefined });

/**
 * Validates a `calendarEvents` response's data.
 */
export const calendarEventsSchema = z.object({
  calendarEvents: z.custom<CalendarEventsResultFieldsFragment>(
    (value: unknown): value is CalendarEventsResultFieldsFragment =>
      typeof value === "object" && value !== null,
  ),
});

/**
 * Event column names a selection accepts.
 */
export const CALENDAR_EVENT_COLUMNS = new Set([
  "duration",
  "end",
  "name",
  "start",
]);

/**
 * Columns excluded when mapping `extras.columns` entries to attribute selection.
 */
export const CALENDAR_NON_ATTRIBUTE_COLUMNS = new Set([
  ...CALENDAR_EVENT_COLUMNS,
  "group",
  "number",
]);

/** Milliseconds in one UTC calendar day. */
export const DAY_MILLISECONDS = 86_400_000;

/** The levels counting days or months: by start, then by end. */
export const PERIOD_READ_LEVELS = {
  day: ["day", "end-day"],
  month: ["month", "end-month"],
} as const;

/** What precedes the date in the key of any of those levels. */
export const PERIOD_KEY_PREFIX = /^(?:end-)?(?:day|month)-/u;

/** The API's name for the `duration` metric, as `duration` selects the column. */
export const TOTAL_DURATION_NAME = "total-duration";

/** The most groups one day or span count read asks for. */
export const COUNT_PAGE_SIZE = 1000;

/** The API's name of each field the link spells otherwise. */
export const SENT_FIELDS: ReadonlyMap<string, string> = new Map([
  ["duration-minutes", "duration"],
]);

/** Each worded comparison as the API's, and whether negated. */
export const SENT_OPERATORS: ReadonlyMap<
  QueryOperator,
  readonly [QueryOperator, boolean]
> = new Map([
  ["EQ", ["IS", false]],
  ["GT", ["GREATER_THAN", false]],
  ["GTE", ["AT_LEAST", false]],
  ["LT", ["LESS_THAN", false]],
  ["LTE", ["AT_MOST", false]],
  ["NEQ", ["IS", true]],
  ["NOT_BETWEEN", ["BETWEEN", true]],
]);

/** The path key of a level's Other group. */
export const OTHER_PATH_KEY = "other";
