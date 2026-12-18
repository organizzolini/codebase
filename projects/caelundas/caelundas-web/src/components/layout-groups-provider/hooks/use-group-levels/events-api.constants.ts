import { Kind, print } from "graphql";
import { z } from "zod";

import { CalendarEventsDocument } from "../../../../graphql/generated/operations";

import type {
  CalendarEventsResultFieldsFragment,
  EventPageQuery,
  FacetFieldsFragment,
} from "../../../../graphql/generated/operations";
import type {
  CalendarEventsRead,
  EventsDataset,
  MetricsData,
} from "./events-api.types";

// 🔐 Private Constants

// 🔑 Public Constants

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

export const CONSTANTS_CACHE = new Map<string, Promise<EventsDataset | null>>();

export const FACETS_CACHE = new Map<string, Promise<FacetFieldsFragment[]>>();

export const METRICS_CACHE = new Map<string, Promise<MetricsData>>();

export const PAGES_CACHE = new Map<string, Promise<EventPageQuery>>();
