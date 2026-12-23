import { Kind, print } from "graphql";
import { z } from "zod";

import { CalendarEventsDocument } from "../../graphql/generated/operations";

import type {
  CalendarEventsResultFieldsFragment,
  FacetFieldsFragment,
} from "../../graphql/generated/operations";
import type { CalendarEventsRead, EventsDataset } from "./events-api.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** Joins a tag path's slugs. */
export const PATH_SEPARATOR = "_";

/** Separates a tag path's names where a person reads them. */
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

/**
 * Validates a GraphQL response envelope: data and errors.
 */
export const responseSchema = z.object({
  data: z.unknown().optional(),
  errors: z.array(z.object({ message: z.string() })).optional(),
});

/**
 * Validates a batched `calendarEvents` data map keyed by alias.
 */
export const batchedCalendarEventsSchema = z.record(
  z.string(),
  z.custom<CalendarEventsResultFieldsFragment>(
    (value: unknown): value is CalendarEventsResultFieldsFragment =>
      typeof value === "object" && value !== null,
  ),
);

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
 * Columns excluded when mapping `extras.columns` entries to tag selection.
 */
export const CALENDAR_NON_TAG_COLUMNS = new Set([
  ...CALENDAR_EVENT_COLUMNS,
  "group",
  "number",
]);

/** Milliseconds in one UTC calendar day. */
export const DAY_MILLISECONDS = 86_400_000;

/** Prefix of a `during_day` group's key, followed by the day as `YYYY_MM_DD`. */
export const DAY_KEY_PREFIX = "during_day_";

/** The API's name for the `duration` metric, as `duration` selects the column. */
export const TOTAL_DURATION_NAME = "total-duration";

/** The most groups one day or span count read asks for. */
export const COUNT_PAGE_SIZE = 1000;

/** Page limit for batched preview calls. */
export const EXTRA_CALL_LIMIT = 100;

/** Pattern matching derived time-period keys on any edge. */
export const TIME_KEY_PATTERN =
  /^(?:(?:end_|during_)?(?:year|month|week|day|weekday|hour)|duration)_.+/u;

/**
 * Printed fragment definitions shared by batched `calendarEvents` requests.
 */
export const CALENDAR_EVENTS_FRAGMENTS = print({
  definitions: CalendarEventsDocument.definitions.filter(
    (definition) => definition.kind === Kind.FRAGMENT_DEFINITION,
  ),
  kind: Kind.DOCUMENT,
});

/**
 * GraphQL argument names and input types for aliased `calendarEvents` calls.
 */
export const CALENDAR_ARGUMENT_SPECS: readonly (readonly [
  "filtering" | "grouping" | "pagination" | "selection" | "sorting",
  string,
])[] = [
  ["filtering", "[FilterItemInput!]"],
  ["grouping", "[[String!]!]"],
  ["sorting", "[SortLevelInput!]"],
  ["selection", "[String!]"],
  ["pagination", "PaginationInput"],
];

// Enough recent windows to step back and forth through a few months, or
// views, without reading any of them twice.
export const CACHED_READS = 24;

export const CALENDAR_EVENTS_CACHE = new Map<
  string,
  Promise<CalendarEventsRead>
>();

/** Active microtask batch waiting to flush as one aliased GraphQL HTTP request. */
export const PENDING_CALENDAR_BATCH: {
  current:
    | undefined
    | {
        declarations: string[];
        promise: Promise<Record<string, CalendarEventsRead>>;
        selections: string[];
        variables: Record<string, unknown>;
      };
} = { current: undefined };

export const CONSTANTS_CACHE = new Map<string, Promise<EventsDataset | null>>();

export const FACETS_CACHE = new Map<string, Promise<FacetFieldsFragment[]>>();
