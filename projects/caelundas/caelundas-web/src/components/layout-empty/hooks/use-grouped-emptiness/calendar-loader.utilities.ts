import {
  describeDataset,
  findEventPage,
  findFacets,
  findViews,
  toEventFilterInput,
  toEventGroupingInput,
  toEventSelectInput,
  toView,
} from "../../../layout-groups-provider/hooks/use-event-pages/hooks/use-page-readers/events-api.utilities";
import {
  getLayoutDays,
  parseCalendarDate,
  toDays,
} from "../../../layouts/hooks/use-calendar-days/calendar-days.utilities";
import { pickOfferedGroups } from "../../../query-bar/components/group-strip/hooks/use-group-query/event-group-layouts.utilities";
import { toSortLevels } from "../../../query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas";
import {
  createEventGroupFields,
  getDefaultGrouping,
  resolveEventGrouping,
} from "../../../query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";
import {
  isMetricLayout,
  readOpeningLayout,
} from "../../../query-bar/components/layout-strip/hooks/use-layout-parameters/layout-names.utilities";
import { DEFAULT_PAGE_SIZE } from "../../../query-bar/components/page-strip/page-strip.constants";

import {
  CACHED_READS,
  CALENDAR_PAGE_SIZE,
  CONSTANTS_CACHE,
  FACETS_CACHE,
  FIRST_PAINT_PAGES,
} from "./calendar-loader.constants";

import type {
  EventGroupLevelInput,
  FacetFieldsFragment,
} from "../../../../graphql/generated/operations";
import type {
  CalendarEventRecord,
  DateSpan,
  EventPageRead,
  EventsDataset,
  EventsReadQuery,
  PageData,
  PageQuery,
} from "../../../layout-groups-provider/hooks/use-event-pages/hooks/use-page-readers/events-api.types";
import type { EventFilterQuery } from "../../../query-bar/components/filter-strip/hooks/use-filter-query/event-filters.types";
import type { CalendarSearch } from "../../../query-bar/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.types";
import type { LayoutName } from "../../../query-bar/components/layout-strip/hooks/use-layout-parameters/layout-names.types";
import type { QuerySortLevel } from "../../../query-bar/components/sort-strip/sort-strip.types";
import type { ResolvedView } from "../../../query-bar/components/view-strip/view-strip.types";
import type {
  CalendarData,
  CalendarEmptiness,
  EmptinessContext,
  FollowingPages,
} from "./calendar-loader.types";

// 🌎 Public Functions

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
    page: { flat: true, limit: 1, page: 1 },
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
  const { anchor, read, visible } = resolveDays(search);
  // The facets are read for the visible days, and the grouping is resolved
  // against them, so a later load waits on nothing here.
  const { dataset, defaultFilter, facets, views } = await readBasics(visible);
  const effectiveFilter = search.filter ?? defaultFilter;
  const filter = toEventFilterInput(effectiveFilter);
  const { grouping, isDefaultGrouping, layout } = resolveGrouping(
    search,
    facets,
  );
  const { events, following, page } = await readEvents(
    search,
    toQueries(search, {
      filter,
      grouping,
      isDefaultGrouping,
      layout,
      read,
    }),
    { grouping, visible },
  );
  const settle = { dataset, filtered: filter !== null, visible };
  const emptiness = await describeLoadedEmptiness(
    {
      events,
      following,
      layout: search.layout,
      // A grouped table, timeline, month, charts or totals reads its groups itself, so it loads no events to explain.
      readsGroups: isGroupedLayout(search, grouping),
    },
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
    groupsSettle: isGroupedLayout(search, grouping) ? settle : null,
    page,
    pageQuery: {
      limit: search.limit ?? DEFAULT_PAGE_SIZE,
      page: search.page ?? 1,
    },
    views,
  };
}

// 🔏 Private Functions

/**
 * Explains empty days from the load alone, unless pages follow or the layout is a metric one.
 */
async function describeLoadedEmptiness(
  loaded: Readonly<{
    events: readonly CalendarEventRecord[];
    following: unknown;
    layout: CalendarSearch["layout"];
    readsGroups: boolean;
  }>,
  settle: EmptinessContext,
): Promise<CalendarEmptiness | null> {
  return loaded.following === null &&
    !loaded.readsGroups &&
    !isMetricLayout(loaded.layout)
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
 * Whether the layout reads its own groups a level at a time: table, timeline, month, charts, totals.
 */
function isGroupedLayout(
  search: CalendarSearch,
  grouping: readonly EventGroupLevelInput[],
): boolean {
  return (
    (search.layout === undefined ||
      search.layout === "table" ||
      search.layout === "timeline" ||
      search.layout === "month" ||
      isMetricLayout(search.layout)) &&
    grouping.length > 0
  );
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
 * Reads the period's events: the table's page, or a first flat page the rest follows.
 */
async function readEvents(
  search: CalendarSearch,
  selected: EventsReadQuery,
  context: Readonly<{
    grouping: readonly EventGroupLevelInput[];
    visible: DateSpan;
  }>,
): Promise<{
  events: CalendarEventRecord[];
  following: null | Omit<FollowingPages, "settle">;
  page: null | PageData;
}> {
  if (isGroupedLayout(search, context.grouping)) {
    return { events: [], following: null, page: null };
  }

  if (search.layout === "table") {
    const paged = {
      ...selected,
      days: toDays(context.visible),
      page: {
        limit: search.limit ?? DEFAULT_PAGE_SIZE,
        page: search.page ?? 1,
      },
    };

    return { ...(await findEventPage(paged)), following: null };
  }

  const flat = {
    ...selected,
    page: { flat: true, limit: CALENDAR_PAGE_SIZE, page: 1 },
  };
  const first = await findEventPage(flat);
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
      page: { ...query.page, page: next },
    });

    events.push(...more);
    next += 1;
  }

  return { events, next };
}

/**
 * The day the search anchors on, today without one, and the days the view
 * shows around it, with the buffer read beyond it.
 */
function resolveDays(search: CalendarSearch): {
  anchor: Date;
  read: DateSpan;
  visible: DateSpan;
} {
  const anchor = parseCalendarDate(search["layout.date"], new Date());

  return {
    anchor,
    ...getLayoutDays(search.layout, anchor, {
      lastDay: search["layout.end"],
      scale: search["layout.scale"],
    }),
  };
}

/**
 * The grouping for any view: offered levels the data has fields for, else every tag root.
 */
function resolveGrouping(
  search: CalendarSearch,
  facets: readonly FacetFieldsFragment[],
): {
  grouping: EventGroupLevelInput[];
  isDefaultGrouping: boolean;
  layout: LayoutName | undefined;
} {
  const layout = readOpeningLayout(search.layout);
  const named = search.group ?? [];
  const offered =
    layout === undefined ? named : pickOfferedGroups(named, layout);
  const fields = createEventGroupFields(facets);
  const resolved = resolveEventGrouping(offered, fields);

  return {
    grouping:
      resolved.length === 0 ? [...getDefaultGrouping(fields)] : resolved,
    isDefaultGrouping: offered.length === 0,
    layout,
  };
}

/**
 * The grouping the API reads: the default's first root alone on the month, week and day, which only color by it.
 */
function toQueriedGrouping(
  context: Readonly<{
    grouping: readonly EventGroupLevelInput[];
    isDefaultGrouping: boolean;
    layout: LayoutName | undefined;
  }>,
): ReturnType<typeof toEventGroupingInput> {
  const { grouping, isDefaultGrouping, layout } = context;
  const isSectioned =
    layout === "timeline" || layout === "table" || isMetricLayout(layout);

  return toEventGroupingInput(
    isDefaultGrouping && layout !== undefined && !isSectioned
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
 * The link's sort, which the API applies to the events of every layout, and to the groups of every layout but the metrics.
 */
function toQueriedSort(search: CalendarSearch): QuerySortLevel[] | undefined {
  const levels: QuerySortLevel[] = [];

  // The metric layouts order a metric sort; the API rejects it on events and groups.
  for (const level of toSortLevels(search.sort)) {
    if (level.sortKey !== "METRIC") {
      levels.push(level);
    }
  }

  return levels.length > 0 ? levels : undefined;
}

/**
 * The events query a view reads: the period, the filter, grouping and sort, and the columns selected.
 */
function toQueries(
  search: CalendarSearch,
  context: Readonly<{
    filter: EventsReadQuery["filter"];
    grouping: readonly EventGroupLevelInput[];
    isDefaultGrouping: boolean;
    layout: LayoutName | undefined;
    read: DateSpan;
  }>,
): EventsReadQuery {
  const query = {
    days: toDays(context.read),
    filter: context.filter,
    grouping: toQueriedGrouping(context),
    sort: toQueriedSort(search),
  };

  return { ...query, select: toQueriedSelect(search) };
}
