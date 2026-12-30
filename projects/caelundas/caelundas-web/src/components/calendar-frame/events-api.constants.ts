import { z } from "zod";

import { createApiReader } from "@codebase/presentation";

import type { CalendarEventsResultFieldsFragment } from "../../graphql/generated/operations";

// 🔐 Private Constants

const environment: Record<string, unknown> = import.meta.env;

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

/** Posts a typed document to the Caelundas API. */
export const queryApi = createApiReader({
  name: "The calendar service",
  url: z
    .string()
    .min(1)
    .catch(DEFAULT_CAELUNDAS_API_URL)
    .parse(environment["VITE_CAELUNDAS_API_URL"]),
});

/**
 * Validates the data of a `calendarEventsByPath` read of one path.
 */
export const calendarEventsSchema = z.object({
  calendarEventsByPath: z.tuple([
    z.custom<CalendarEventsResultFieldsFragment>(
      (value: unknown): value is CalendarEventsResultFieldsFragment =>
        typeof value === "object" && value !== null,
    ),
  ]),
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

/** The facets counting days or months, by start and by end. */
export const PERIOD_READ_FACETS = {
  day: ["day", "end-day"],
  month: ["month", "end-month"],
} as const;

/** What precedes the date in the key of any of those facets. */
export const PERIOD_KEY_PREFIX = /^(?:end-)?(?:day|month)-/u;

/** The API's name for the `duration` metric, as `duration` selects the column. */
export const TOTAL_DURATION_NAME = "total-duration";

/** The most groups the top facet's count read asks for: the API's most. */
export const COUNT_PAGE_SIZE = 25_000;

/** The groups an opened path's count read asks for: 32 paths share a request. */
export const OPENED_COUNT_PAGE_SIZE = 750;

/** The path key of a facet's Other group. */
export const OTHER_PATH_KEY = "other";
