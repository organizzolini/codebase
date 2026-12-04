import { isMetricLayout } from "../../../../../hooks/use-layout-params/layout-names.utilities";
import { toEventFilterInput } from "../../../../querying/query-bar/components/filter-strip/components/event-filter-model/event-filter-input.utilities";
import {
  createEventGroupFields,
  getDefaultGrouping,
  resolveEventGrouping,
} from "../../../../querying/query-bar/components/group-strip/components/event-group-model/event-group-fields.utilities";
import { toEventGroupingInput } from "../../../../querying/query-bar/components/group-strip/components/event-group-model/event-group-input.utilities";
import { DEFAULT_PAGE_SIZE } from "../../../../querying/query-bar/components/page-strip/page-strip.constants";
import { toEventSelectInput } from "../../../../querying/query-bar/components/select-strip/select-strip-scope.utilities";
import { toEventSortInput } from "../../../../querying/query-bar/components/sort-strip/sort-strip.utilities";
import { toView } from "../../../../querying/query-bar/components/view-strip/components/views/views.utilities";
import { readTimeZone } from "../../events-calendar.utilities";
import { DAY_MILLISECONDS } from "../calendar-window/calendar-window.constants";
import {
  addCalendarDays,
  formatCalendarDate,
  getLayoutWindows,
  parseCalendarDate,
} from "../calendar-window/calendar-window.utilities";
import {
  describeDataset,
  findEventGroups,
  findEventPage,
  findFacets,
  findViews,
} from "../events-api/events-api.utilities";

import {
  CACHED_READS,
  CALENDAR_PAGE_SIZE,
  CONSTANTS_CACHE,
  DAY_LENGTH,
  FACETS_CACHE,
  FIRST_PAINT_PAGES,
  GROUPS_CACHE,
} from "./calendar-loader.constants";

import type { FacetFieldsFragment } from "../../../../../graphql/generated/operations";
import type { EventFilterQuery } from "../../../../querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
import type { EventGroupLevel } from "../../../../querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { ResolvedView } from "../../../../querying/query-bar/components/view-strip/components/views/views.types";
import type { CalendarSearch } from "../../calendar-search.types";
import type {
  EventPageRead,
  EventsReadQuery,
  PageData,
  PageQuery,
} from "../events-api/events-api.types";
import type {
  CalendarData,
  CalendarEmptiness,
  EmptinessContext,
  FollowingPages,
} from "./calendar-loader.types";
import type {
  CalendarEventRecord,
  DateSpan,
  EventsDataset,
  GroupOrder,
} from "./calendar-records.types";

/**
 * Explains why the view's days hold no events. A one-row probe runs only when
 * a filter emptied them.
 */
export async function describeEmptiness(
  data: EmptinessContext & { events: readonly CalendarEventRecord[] },
): Promise<CalendarEmptiness | null> {
  const { dataset, events, filtered, visible } = data;

  if (hasShown(events, visible)) {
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

  // One unfiltered event in the shown days is all the notice asks of the API.
  const probe = await findEventPage({
    days: toDays(visible),
    page: { flat: true, number: 1, size: 1 },
  });

  return hasShown(probe.events, visible)
    ? { kind: "filter" }
    : { kind: "match" };
}

/**
 * Reads the events in the view's period, plus a buffer, that pass the filter.
 * Reads are cached by period and filter.
 */
export async function loadCalendar(
  search: CalendarSearch,
): Promise<CalendarData> {
  const { anchor, read, visible } = resolveWindows(search);
  // The facets are read for the visible days, and the grouping is resolved
  // against them, so a later load waits on nothing here.
  const { dataset, defaultFilter, facets, views } = await readBasics(visible);
  const effectiveFilter = search.filter ?? defaultFilter;
  const filter = toEventFilterInput(effectiveFilter);
  const grouping = resolveGrouping(search, facets);
  const { events, following, groupOrder, page } = await readEvents(
    search,
    toQueries(search, { filter, grouping, read }),
    { anchor, timeZone: readTimeZone(dataset), visible },
  );
  const settle = { dataset, filtered: filter !== null, visible };
  const emptiness = await describeLoadedEmptiness(
    { events, following, layout: search.layout },
    settle,
  );

  return {
    anchor,
    dataset,
    emptiness,
    events,
    facets,
    filter: effectiveFilter,
    filtered: filter !== null,
    following: following === null ? null : { ...following, settle },
    grouping,
    groupOrder,
    page,
    views,
  };
}

/**
 * Explains empty days from the load alone, unless pages follow or the layout is a metric one.
 */
async function describeLoadedEmptiness(
  loaded: Readonly<{
    events: readonly CalendarEventRecord[];
    following: unknown;
    layout: CalendarSearch["layout"];
  }>,
  settle: EmptinessContext,
): Promise<CalendarEmptiness | null> {
  return loaded.following === null && !isMetricLayout(loaded.layout)
    ? describeEmptiness({ ...settle, events: loaded.events })
    : null;
}

/**
 * Whether an event overlaps the days a view shows.
 */
function hasShown(
  events: readonly CalendarEventRecord[],
  visible: DateSpan,
): boolean {
  // A loop rather than a callback keeps the call stacks shallow.
  for (const event of events) {
    if (event.start < visible.end && event.end >= visible.start) {
      return true;
    }
  }

  return false;
}

/**
 * Reads the view's facets, plus the dataset and views, which hold for any
 * period.
 */
async function readBasics(visible: DateSpan): Promise<{
  dataset: EventsDataset | null;
  defaultFilter: EventFilterQuery | undefined;
  facets: FacetFieldsFragment[];
  views: ResolvedView[];
}> {
  const [facets, constants] = await Promise.all([
    readCached(FACETS_CACHE, JSON.stringify(toDays(visible)), async () =>
      findFacets(toDays(visible)),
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
 * Reads the period's events: the table's page, or a first flat page the rest follows; the timeline adds its group order.
 */
async function readEvents(
  search: CalendarSearch,
  queries: Readonly<{ query: EventsReadQuery; selected: EventsReadQuery }>,
  context: Readonly<{ anchor: Date; timeZone: string; visible: DateSpan }>,
): Promise<{
  events: CalendarEventRecord[];
  following: null | Omit<FollowingPages, "settle">;
  groupOrder: GroupOrder[] | null;
  page: null | PageData;
}> {
  const { query, selected } = queries;

  if (search.layout === "table") {
    const paged = {
      ...selected,
      days: toTableDays(context),
      page: {
        number: search.page ?? 1,
        size: search["page.size"] ?? DEFAULT_PAGE_SIZE,
      },
    };

    return { ...(await findEventPage(paged)), following: null };
  }

  const ordered = toGroupQuery(search, query);
  const flat = {
    ...selected,
    page: { flat: true, number: 1, size: CALENDAR_PAGE_SIZE },
  };
  const [first, groupOrder] = await Promise.all([
    findEventPage(flat),
    ordered === null
      ? null
      : readCached(GROUPS_CACHE, JSON.stringify(ordered), async () =>
          findEventGroups(ordered),
        ),
  ]);
  // A metric layout lists no events, so it reads no further.
  const read = isMetricLayout(search.layout)
    ? { events: first.events, next: first.page.count + 1 }
    : await readUntilShown(flat, first, context.visible);

  return {
    events: read.events,
    following:
      read.next > first.page.count
        ? null
        : {
            count: first.page.count,
            next: read.next,
            query: flat,
          },
    groupOrder,
    page: null,
  };
}

/**
 * Reads on from the first page until an event shows in the days, a few pages are in, or none is left.
 */
async function readUntilShown(
  query: EventsReadQuery & { page: PageQuery },
  first: EventPageRead,
  visible: DateSpan,
): Promise<{ events: CalendarEventRecord[]; next: number }> {
  const events = [...first.events];
  let next = 2;

  while (
    next <= first.page.count &&
    next <= FIRST_PAINT_PAGES &&
    !hasShown(events, visible)
  ) {
    const { events: more } = await findEventPage({
      ...query,
      page: { ...query.page, number: next },
    });

    events.push(...more);
    next += 1;
  }

  return { events, next };
}

/**
 * The grouping for any view, kept to the fields the data has, the default's
 * every tag root when the link leaves none.
 */
function resolveGrouping(
  search: CalendarSearch,
  facets: readonly FacetFieldsFragment[],
): EventGroupLevel[] {
  const fields = createEventGroupFields(facets);
  const resolved = resolveEventGrouping(search.group ?? [], fields);

  return resolved.length === 0 ? [...getDefaultGrouping(fields)] : resolved;
}

/**
 * The day the search anchors on, today without one, and the days the view
 * shows around it, with the buffer read beyond it.
 */
function resolveWindows(search: CalendarSearch): {
  anchor: Date;
  read: DateSpan;
  visible: DateSpan;
} {
  const anchor = parseCalendarDate(search["layout.date"], new Date());

  return {
    anchor,
    ...getLayoutWindows(search.layout, anchor, {
      agendaDays: search["layout.days"],
      scale: search["layout.scale"],
    }),
  };
}

/**
 * The first and last local day of a span of UTC midnights, which stand for calendar days.
 */
function toDays(span: DateSpan): readonly [string, string] {
  return [
    span.start.toISOString().slice(0, DAY_LENGTH),
    new Date(span.end.getTime() - 1).toISOString().slice(0, DAY_LENGTH),
  ];
}

/**
 * The query for the API's group order: the timeline's events under a sort and grouping; none otherwise.
 */
function toGroupQuery(
  search: CalendarSearch,
  query: EventsReadQuery,
): EventsReadQuery | null {
  return search.layout !== "timeline" ||
    query.sort === undefined ||
    query.grouping === null
    ? null
    : query;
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
 * The link's sort, which the API applies to the events of every layout, and to the groups of the table and timeline.
 */
function toQueriedSort(
  search: CalendarSearch,
): ReturnType<typeof toEventSortInput> | undefined {
  const levels = toEventSortInput(search.sort ?? []);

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
    read: DateSpan;
  }>,
): { query: EventsReadQuery; selected: EventsReadQuery } {
  const query = {
    days: toDays(context.read),
    filter: context.filter,
    grouping: toQueriedGrouping(search, context.grouping),
    sort: toQueriedSort(search),
  };

  return { query, selected: { ...query, select: toQueriedSelect(search) } };
}

/**
 * The table's days in the data's zone: the day it opens on and the ones after it.
 */
function toTableDays(
  context: Readonly<{
    anchor: Date;
    timeZone: string;
    visible: DateSpan;
  }>,
): readonly [string, string] {
  const from = formatCalendarDate(context.anchor, context.timeZone);
  const count = Math.round(
    (context.visible.end.getTime() - context.visible.start.getTime()) /
      DAY_MILLISECONDS,
  );

  return [from, addCalendarDays(from, count - 1)];
}
