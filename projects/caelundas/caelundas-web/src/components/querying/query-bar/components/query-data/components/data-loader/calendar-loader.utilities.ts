import {
  isMetricLayout,
  readOpeningLayout,
} from "../../../../../../../hooks/layouts/use-layout-parameters/layout-names.utilities";
import { pickOfferedGroups } from "../../../group-strip/components/event-group-model/event-group-layouts.utilities";
import { DEFAULT_PAGE_SIZE } from "../../../page-strip/page-strip.constants";
import {
  describeDataset,
  findEventPage,
  findFacets,
  findViews,
  toEventFilterInput,
  toEventGroupingInput,
  toEventSelectInput,
  toView,
} from "../data-api/events-api.utilities";
import {
  getLayoutDays,
  parseCalendarDate,
  toDays,
  toRangeDates,
} from "../data-days/calendar-days.utilities";
import { toSortLevels } from "../data-search/calendar-search.schemas";
import {
  createEventGroupFields,
  getDefaultGrouping,
  resolveEventGrouping,
} from "../data-search/calendar-search.utilities";

import { readCached } from "./calendar-cache.utilities";
import { readEveryEvent, toSpanningQuery } from "./calendar-events.utilities";
import {
  CALENDAR_PAGE_SIZE,
  CONSTANTS_CACHE,
  FACETS_CACHE,
} from "./calendar-loader.constants";
import { chooseMetrics, readLayoutMetrics } from "./calendar-metrics.utilities";

import type {
  EventGroupLevelInput,
  FacetFieldsFragment,
} from "../../../../../../../graphql/generated/operations";
import type { LayoutName } from "../../../../../../../hooks/layouts/use-layout-parameters/layout-names.types";
import type { EventFilterQuery } from "../../../filter-strip/components/event-filter-model/event-filters.types";
import type { QuerySortLevel } from "../../../sort-strip/sort-strip.types";
import type { ResolvedView } from "../../../view-strip/components/views/views.types";
import type { EventsReadQuery, PageData } from "../data-api/events-api.types";
import type { CalendarSearch } from "../data-search/calendar-search.types";
import type {
  CalendarData,
  CalendarEmptiness,
  EmptinessContext,
} from "./calendar-loader.types";
import type { LoadedMetrics } from "./calendar-metrics.types";
import type {
  CalendarEventRecord,
  DateSpan,
  EventsDataset,
} from "./calendar-records.types";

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
  linkSearch: CalendarSearch,
): Promise<CalendarData> {
  const { anchor, read, search, visible } = resolveWindow(linkSearch);
  // The facets are read for the visible days, and the grouping is resolved
  // against them, so a later load waits on nothing here.
  const { dataset, defaultFilter, facets, views } = await readBasics(visible);
  const effectiveFilter = search.filter ?? defaultFilter;
  const filter = toEventFilterInput(effectiveFilter);
  const { grouping, isDefaultGrouping } = resolveGrouping(search, facets);
  const { events, page, spanning } = await readEvents(
    search,
    toQueries(search, {
      filter,
      grouping,
      isDefaultGrouping,
      layout: search.layout,
      read,
    }),
    { anchor, grouping, visible },
  );
  const settle = { dataset, filtered: filter !== null, visible };
  const { emptiness, groupsSettle } = await describeLoad(
    search,
    { events, grouping },
    settle,
  );
  const metrics = await readLoadedMetrics(search, {
    anchor,
    filter,
    grouping,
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
    groupsSettle,
    layout: search.layout,
    metrics,
    page,
    pageQuery: {
      limit: search.limit ?? DEFAULT_PAGE_SIZE,
      page: search.page ?? 1,
    },
    spanning,
    views,
  };
}

// 🔏 Private Functions

/**
 * Explains empty days from the load alone, unless the layout reads its groups or is a metric one.
 */
async function describeLoad(
  search: CalendarSearch,
  loaded: Readonly<{
    events: readonly CalendarEventRecord[];
    grouping: readonly EventGroupLevelInput[];
  }>,
  settle: EmptinessContext,
): Promise<Pick<CalendarData, "emptiness" | "groupsSettle">> {
  // A grouped table, timeline, month, charts or totals reads its groups itself, so it loads no events to explain.
  const readsGroups = isGroupedLayout(search, loaded.grouping);

  return {
    emptiness:
      !readsGroups && !isMetricLayout(search.layout)
        ? await describeEmptiness({ ...settle, events: loaded.events })
        : null,
    groupsSettle: readsGroups ? settle : null,
  };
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
 * Reads the period's events: the table's page, every page of a flat layout's, or a metric layout's first page; a month's bars too.
 */
async function readEvents(
  search: CalendarSearch,
  selected: EventsReadQuery,
  context: Readonly<{
    anchor: Date;
    grouping: readonly EventGroupLevelInput[];
    visible: DateSpan;
  }>,
): Promise<{
  events: CalendarEventRecord[];
  page: null | PageData;
  spanning: CalendarEventRecord[];
}> {
  // An ungrouped month has no groups to draw bars for, so it reads none.
  const spanning =
    search.layout === "month" && context.grouping.length > 0
      ? await readEveryEvent(
          toSpanningQuery({
            anchor: context.anchor,
            days: selected.days,
            filter: selected.filter,
            grouping: context.grouping,
            sort: selected.sort,
          }),
          CALENDAR_PAGE_SIZE,
        )
      : [];

  if (isGroupedLayout(search, context.grouping)) {
    return { events: [], page: null, spanning };
  }

  if (search.layout === "table") {
    return {
      ...(await findEventPage({
        ...selected,
        days: toDays(context.visible),
        page: {
          limit: search.limit ?? DEFAULT_PAGE_SIZE,
          page: search.page ?? 1,
        },
      })),
      spanning,
    };
  }

  if (isMetricLayout(search.layout)) {
    const first = await findEventPage({
      ...selected,
      page: { flat: true, limit: CALENDAR_PAGE_SIZE, page: 1 },
    });

    return { events: first.events, page: null, spanning };
  }

  return {
    events: await readEveryEvent(selected, CALENDAR_PAGE_SIZE),
    page: null,
    spanning,
  };
}

/**
 * Reads the metrics a metric layout shows over its days, under the filter and grouping; none on any other layout.
 */
async function readLoadedMetrics(
  search: CalendarSearch,
  context: Readonly<{
    anchor: Date;
    filter: EventsReadQuery["filter"];
    grouping: readonly EventGroupLevelInput[];
  }>,
): Promise<LoadedMetrics | null> {
  const chosen = await chooseMetrics({
    layout: search.layout,
    linked: search["select.metrics"],
    sort: toSortLevels(search.sort),
  });
  const { first, last } = toRangeDates(context.anchor, search["layout.end"]);

  return chosen === null
    ? null
    : readLayoutMetrics({
        chosen,
        compare: search["layout.compare"],
        days: [first, last],
        filter: context.filter ?? null,
        grouping: context.grouping,
      });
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
} {
  const named = search.group ?? [];
  const offered =
    search.layout === undefined
      ? named
      : pickOfferedGroups(named, search.layout);
  const fields = createEventGroupFields(facets);
  const resolved = resolveEventGrouping(offered, fields);

  return {
    grouping:
      resolved.length === 0 ? [...getDefaultGrouping(fields)] : resolved,
    isDefaultGrouping: offered.length === 0,
  };
}

/**
 * The search with the opening layout, the day it anchors on (today if none), and the days it shows and reads around it.
 */
function resolveWindow(linkSearch: CalendarSearch): {
  anchor: Date;
  read: DateSpan;
  search: CalendarSearch;
  visible: DateSpan;
} {
  // The layout stays undefined only where there is no window to measure.
  const search = {
    ...linkSearch,
    layout: readOpeningLayout(linkSearch.layout),
  };
  const anchor = parseCalendarDate(search["layout.date"], new Date());

  return {
    anchor,
    search,
    ...getLayoutDays(search.layout, anchor, {
      lastDay: search["layout.end"],
      scale: search["layout.scale"],
    }),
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
