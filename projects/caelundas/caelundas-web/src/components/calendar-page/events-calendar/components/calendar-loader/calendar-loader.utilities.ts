import { isMetricLayout } from "../../../../../hooks/use-layout-params/layout-names.utilities";
import { toEventFilterInput } from "../../../../query-bar/filter-strip/components/event-filter-model/event-filter-input.utilities";
import {
  createEventGroupFields,
  getDefaultGrouping,
  resolveEventGrouping,
} from "../../../../query-bar/group-strip/components/event-group-model/event-group-fields.utilities";
import { toEventGroupingInput } from "../../../../query-bar/group-strip/components/event-group-model/event-group-input.utilities";
import { DEFAULT_PAGE_SIZE } from "../../../../query-bar/page-strip/page-strip.constants";
import { toEventSelectInput } from "../../../../query-bar/select-strip/select-strip-scope.utilities";
import { toEventSortInput } from "../../../../query-bar/sort-strip/sort-strip.utilities";
import { toView } from "../../../../query-bar/view-strip/components/views/views.utilities";
import { readTimeZone } from "../../events-calendar.utilities";
import { DAY_MILLISECONDS } from "../calendar-window/calendar-window.constants";
import {
  addCalendarDays,
  formatCalendarDate,
  getZonedMidnight,
  parseCalendarDate,
} from "../calendar-window/calendar-window.utilities";
import {
  describeDataset,
  findEventGroups,
  findEventPage,
  findEvents,
  findFacets,
  findViews,
  findViewWindows,
} from "../events-api/events-api.utilities";

import {
  CACHED_READS,
  CONSTANTS_CACHE,
  EVENTS_CACHE,
  FACETS_CACHE,
  GROUPS_CACHE,
  PAGES_CACHE,
} from "./calendar-loader.constants";

import type { EventFilterQuery } from "../../../../query-bar/filter-strip/components/event-filter-model/event-filters.types";
import type { EventGroupLevel } from "../../../../query-bar/group-strip/components/event-group-model/event-groups.types";
import type { ResolvedView } from "../../../../query-bar/view-strip/components/views/views.types";
import type { CalendarSearch } from "../../calendar-search.types";
import type { EventsReadQuery, PageData } from "../events-api/events-api.types";
import type { CalendarData, CalendarEmptiness } from "./calendar-loader.types";
import type {
  CalendarEventRecord,
  EventFacet,
  EventsDataset,
  GroupOrder,
  Period,
} from "./calendar-records.types";

/**
 * Reads the events in the view's period, plus a buffer, that pass the filter.
 * Reads are cached by period and filter.
 */
export async function loadCalendar(
  search: CalendarSearch,
): Promise<CalendarData> {
  const { anchor, read, visible } = await resolveWindows(search);
  // The facets are read for the visible days, and the grouping is resolved
  // against them, so a later load waits on nothing here.
  const { dataset, defaultFilter, facets, views } = await readBasics(visible);
  const effectiveFilter = search.filter ?? defaultFilter;
  const filter = toEventFilterInput(effectiveFilter);
  const grouping = resolveGrouping(search, facets);
  const { events, groupOrder, page } = await readEvents(
    search,
    toQueries(search, { filter, grouping, read }),
    { anchor, timeZone: readTimeZone(dataset), visible },
  );
  const emptiness = await describeEmptiness({
    dataset,
    events,
    filtered: filter !== null,
    period: read,
    visible,
  });

  return {
    anchor,
    dataset,
    emptiness,
    events,
    facets,
    filter: effectiveFilter,
    filtered: filter !== null,
    grouping,
    groupOrder,
    page,
    period: read,
    views,
  };
}

/**
 * Explains why the view's days hold no events. A second query runs only when
 * a filter emptied them.
 */
async function describeEmptiness(data: {
  dataset: EventsDataset | null;
  events: readonly CalendarEventRecord[];
  filtered: boolean;
  period: Period;
  visible: Period;
}): Promise<CalendarEmptiness | null> {
  const { dataset, events, filtered, period, visible } = data;

  if (events.some((event) => isShown(event, visible))) {
    return null;
  }

  if (dataset === null) {
    return { kind: "database" };
  }

  if (visible.end <= dataset.start) {
    return { dataset, jumpTo: dataset.start, kind: "range" };
  }

  if (visible.start > dataset.end) {
    return { dataset, jumpTo: dataset.end, kind: "range" };
  }

  if (!filtered) {
    return { kind: "match" };
  }

  const everything = { period };
  const unfiltered = await readCached(
    EVENTS_CACHE,
    JSON.stringify(everything),
    async () => findEvents(everything),
  );

  return unfiltered.some((event) => isShown(event, visible))
    ? { kind: "filter" }
    : { kind: "match" };
}

/**
 * Whether an event overlaps the days a view shows.
 */
function isShown(event: CalendarEventRecord, visible: Period): boolean {
  return event.start < visible.end && event.end >= visible.start;
}

/**
 * Reads the view's facets, plus the dataset and views, which hold for any
 * period.
 */
async function readBasics(visible: Period): Promise<{
  dataset: EventsDataset | null;
  defaultFilter: EventFilterQuery | undefined;
  facets: EventFacet[];
  views: ResolvedView[];
}> {
  const [facets, constants] = await Promise.all([
    readCached(
      FACETS_CACHE,
      `${visible.start.toISOString()}|${visible.end.toISOString()}`,
      async () => findFacets(visible),
    ),
    readCached(CONSTANTS_CACHE, "constants", readConstants),
  ]);

  return { ...constants, facets };
}

/**
 * Answers a read from a promise cache, keeping the most recent. A failed read
 * is forgotten, so Retry reads again.
 */
async function readCached<TValue>(
  cache: Map<string, Promise<TValue>>,
  key: string,
  read: () => Promise<TValue>,
): Promise<TValue> {
  let value = cache.get(key);

  if (value === undefined) {
    value = read();
    value.catch(() => {
      cache.delete(key);
    });
  } else {
    // Moved to the back, so the least recently read goes first.
    cache.delete(key);
  }

  cache.set(key, value);

  for (const oldest of cache.keys()) {
    if (cache.size <= CACHED_READS) {
      break;
    }

    cache.delete(oldest);
  }

  return value;
}

/**
 * Reads the dataset and the views, with the default one's filter, which the
 * API resolved against the data.
 */
async function readConstants(): Promise<{
  dataset: EventsDataset | null;
  defaultFilter: EventFilterQuery | undefined;
  views: ResolvedView[];
}> {
  const [dataset, { defaultView, views: found }] = await Promise.all([
    describeDataset(),
    findViews(),
  ]);
  const views: ResolvedView[] = [];

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const view of found) {
    views.push(toView(view));
  }

  return {
    dataset,
    defaultFilter:
      defaultView === null ? undefined : toView(defaultView).filter,
    views,
  };
}

/**
 * Reads the period's events, with the timeline's group order; the table reads one page, which carries its own.
 */
async function readEvents(
  search: CalendarSearch,
  queries: Readonly<{ query: EventsReadQuery; selected: EventsReadQuery }>,
  context: Readonly<{ anchor: Date; timeZone: string; visible: Period }>,
): Promise<{
  events: CalendarEventRecord[];
  groupOrder: GroupOrder[] | null;
  page: null | PageData;
}> {
  const { query, selected } = queries;

  if (search.layout === "table") {
    const paged = {
      ...selected,
      page: {
        number: search.page ?? 1,
        size: search["page.size"] ?? DEFAULT_PAGE_SIZE,
      },
      period: toTablePeriod(context),
    };

    return readCached(PAGES_CACHE, JSON.stringify(paged), async () =>
      findEventPage(paged),
    );
  }

  const ordered = toGroupQuery(query);
  const [events, groupOrder] = await Promise.all([
    readCached(EVENTS_CACHE, JSON.stringify(selected), async () =>
      findEvents(selected),
    ),
    ordered === null
      ? null
      : readCached(GROUPS_CACHE, JSON.stringify(ordered), async () =>
          findEventGroups(ordered),
        ),
  ]);

  return { events, groupOrder, page: null };
}

/**
 * The grouping for any view, kept to the fields the data has, the default's
 * every tag root when the link leaves none.
 */
function resolveGrouping(
  search: CalendarSearch,
  facets: readonly EventFacet[],
): EventGroupLevel[] {
  const fields = createEventGroupFields(facets);
  const resolved = resolveEventGrouping(search.group ?? [], fields);

  return resolved.length === 0 ? [...getDefaultGrouping(fields)] : resolved;
}

/**
 * The day the search anchors on, today without one, and the period the view
 * shows around it, with the buffer read beyond it.
 */
async function resolveWindows(search: CalendarSearch): Promise<{
  anchor: Date;
  read: Period;
  visible: Period;
}> {
  const anchor = parseCalendarDate(search["layout.date"], new Date());

  return {
    anchor,
    ...(await findViewWindows({
      agendaDays: search["layout.days"],
      anchor,
      scale: search["layout.scale"],
      view: search.layout,
    })),
  };
}

/**
 * The query for the API's group order: the timeline's events under a sort and grouping; none otherwise.
 */
function toGroupQuery(query: EventsReadQuery): EventsReadQuery | null {
  return query.sort === undefined || query.grouping === null ? null : query;
}

/**
 * The grouping the API reads: the default's first root alone on the month, week and day, which only color by it.
 */
function toQueriedGrouping(
  search: CalendarSearch,
  grouping: readonly EventGroupLevel[],
): ReturnType<typeof toEventGroupingInput> {
  const isSectioned =
    search.layout === "timeline" ||
    search.layout === "table" ||
    isMetricLayout(search.layout);

  return toEventGroupingInput(
    search.group === undefined && search.layout !== undefined && !isSectioned
      ? grouping.slice(0, 1)
      : grouping,
  );
}

/**
 * The columns and tags the table shows, and every tag when colors read them; other layouts select nothing.
 */
function toQueriedSelect(
  search: CalendarSearch,
): ReturnType<typeof toEventSelectInput> | undefined {
  return search.layout === "table"
    ? toEventSelectInput(
        search["select.columns"],
        search["layout.colors"] !== false,
      )
    : undefined;
}

/**
 * The link's sort for the table and timeline, whose events and groups the API orders; none for the rest.
 */
function toQueriedSort(
  search: CalendarSearch,
): ReturnType<typeof toEventSortInput> | undefined {
  const isOrdered = search.layout === "timeline" || search.layout === "table";
  const levels = isOrdered ? toEventSortInput(search.sort ?? []) : [];

  return levels.length > 0 ? levels : undefined;
}

/**
 * The events query a view reads: the period, the filter, grouping and sort, and the columns selected.
 */
function toQueries(
  search: CalendarSearch,
  context: Readonly<{
    filter: EventsReadQuery["filter"];
    grouping: readonly EventGroupLevel[];
    read: Period;
  }>,
): { query: EventsReadQuery; selected: EventsReadQuery } {
  const query = {
    filter: context.filter,
    grouping: toQueriedGrouping(search, context.grouping),
    period: context.read,
    sort: toQueriedSort(search),
  };

  return { query, selected: { ...query, select: toQueriedSelect(search) } };
}

/**
 * The table's days between the data's zone midnights, not UTC's, so the server counts what the table lists.
 */
function toTablePeriod(
  context: Readonly<{
    anchor: Date;
    timeZone: string;
    visible: Period;
  }>,
): Period {
  const from = formatCalendarDate(context.anchor, context.timeZone);
  const days = Math.round(
    (context.visible.end.getTime() - context.visible.start.getTime()) /
      DAY_MILLISECONDS,
  );

  return {
    end: getZonedMidnight(addCalendarDays(from, days), context.timeZone),
    start: getZonedMidnight(from, context.timeZone),
  };
}
