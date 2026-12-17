import type {
  EventPageQuery,
  FacetFieldsFragment,
} from "../../../../graphql/generated/operations";
import type { EventsDataset } from "../../../layout-groups-provider/hooks/use-event-pages/hooks/use-page-readers/events-api.types";
import type { EventFilterQuery } from "../../../query-bar/components/filter-strip/hooks/use-filter-query/event-filters.types";
import type { ResolvedView } from "../../../query-bar/components/view-strip/view-strip.types";
import type { HeldTopPage } from "./use-grouped-emptiness.types";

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

export const PAGES_CACHE = new Map<string, Promise<EventPageQuery>>();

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

/** No top page read yet. */
export const NO_TOP_PAGE: HeldTopPage = { answers: undefined, page: null };
