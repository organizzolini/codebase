import type { EventFilterQuery } from "../../../../query-bar/filter-strip/components/event-filter-model/event-filters.types";
import type { ResolvedView } from "../../../../query-bar/view-strip/components/views/views.types";
import type { EventPageRead } from "../events-api/events-api.types";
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

export const PAGES_CACHE = new Map<string, Promise<EventPageRead>>();

export const EVENTS_CACHE = new Map<string, Promise<CalendarEventRecord[]>>();

// Enough recent windows to step back and forth through a few months, or
// views, without reading any of them twice.
export const CACHED_READS = 24;

// What the last load of the landing page, a visit and not a preload, read: a
// change to the link that leaves it the same, such as one to the backdrop's
// `skyfield.*` keys, has nothing for the loader to reload.
export const loadedKeys = { current: "" };
