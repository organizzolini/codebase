import type { EventPageQuery } from "../../../../../graphql/generated/operations";
import type { EventFilterQuery } from "../../../../query-bar/filter-strip/components/event-filter-model/event-filters.types";
import type { ResolvedView } from "../../../../query-bar/view-strip/components/views/views.types";
import type {
  CalendarEventRecord,
  EventFacet,
  EventsDataset,
  GroupOrder,
} from "./calendar-records.types";

export const CONSTANTS_CACHE = new Map<
  string,
  Promise<{
    dataset: EventsDataset | null;
    defaultFilter: EventFilterQuery | undefined;
    views: ResolvedView[];
  }>
>();

export const FACETS_CACHE = new Map<string, Promise<EventFacet[]>>();

export const GROUPS_CACHE = new Map<string, Promise<GroupOrder[]>>();

export const PAGES_CACHE = new Map<string, Promise<EventPageQuery>>();

export const EVENTS_CACHE = new Map<string, Promise<CalendarEventRecord[]>>();

// The events a calendar layout reads at first, and in each page after, so the
// first paint waits on one page and not on the whole period.
export const CALENDAR_PAGE_SIZE = 500;

// The most pages read before the first paint while none shows an event in the
// days, so an empty window never waits on every page; the rest follow.
export const FIRST_PAINT_PAGES = 3;

// Enough recent windows to step back and forth through a few months, or
// views, without reading any of them twice.
export const CACHED_READS = 24;

// What the last load of the landing page, a visit and not a preload, read: a
// change to the link that leaves it the same, such as one to the backdrop's
// `skyfield.*` keys, has nothing for the loader to reload.
export const loadedKeys = { current: "" };
