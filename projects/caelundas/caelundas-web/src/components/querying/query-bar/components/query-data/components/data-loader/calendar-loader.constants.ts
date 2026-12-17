import type {
  EventPageQuery,
  FacetFieldsFragment,
} from "../../../../../../../graphql/generated/operations";
import type { EventFilterQuery } from "../../../filter-strip/components/event-filter-model/event-filters.types";
import type { ResolvedView } from "../../../view-strip/components/views/views.types";
import type { MetricsData } from "../data-api/events-api.types";
import type { AskedLinks } from "./calendar-follow.types";
import type { EventsDataset } from "./calendar-records.types";

// 🔐 Private Constants

// 🔑 Public Constants

export const CONSTANTS_CACHE = new Map<
  string,
  Promise<{
    dataset: EventsDataset | null;
    defaultFilter: EventFilterQuery | undefined;
    views: ResolvedView[];
  }>
>();

export const FACETS_CACHE = new Map<string, Promise<FacetFieldsFragment[]>>();

export const METRICS_CACHE = new Map<string, Promise<MetricsData>>();

export const PAGES_CACHE = new Map<string, Promise<EventPageQuery>>();

// The events a flat calendar layout reads in each page. A flat layout reads
// every page before the calendar paints, so this sets how many requests a
// period takes, not when it paints.
export const CALENDAR_PAGE_SIZE = 500;

// Enough recent windows to step back and forth through a few months, or
// views, without reading any of them twice.
export const CACHED_READS = 24;

// What the last load of the landing page, a visit and not a preload, read: a
// change to the link that leaves it the same, such as one to the backdrop's
// `skyfield.*` keys, has nothing for the loader to reload.
export const loadedKeys = { current: "" };

// The links asked for and the loader run in progress, so a link
// that arrives while a load runs, which the router hands the running load's
// answer to, is read by that load before it returns.
export const askedLinks: AskedLinks = {
  count: 0,
  link: undefined,
  run: undefined,
};
