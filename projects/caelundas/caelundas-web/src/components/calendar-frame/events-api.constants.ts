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

/** Names an open edge, and the length of an event that has one. */
export const OPEN_EDGE_LABEL = "Ongoing";

/** Where an open start is drawn from: the ephemeris data's first minute, never written as text. */
export const OPEN_START = new Date("1900-01-01T00:00:00Z");

/** Where an open end is drawn to: the ephemeris data's last minute, never written as text. */
export const OPEN_END = new Date("2100-12-31T23:59:00Z");

/** Separates a tag path's names where a person reads them. */
export const NAME_SEPARATOR = " / ";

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
 * Event column names accepted by `SelectionItemInput.column`.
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

/** Page limit for batched day-count and preview calls. */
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
  ["selection", "[SelectionItemInput!]"],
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
