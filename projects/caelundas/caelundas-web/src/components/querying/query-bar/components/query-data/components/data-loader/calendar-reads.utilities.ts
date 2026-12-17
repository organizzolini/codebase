import { resolveColumns } from "../../../../../../../hooks/layout-database-table/use-table/hooks/use-table-columns/use-table-columns.utilities";
import { DEFAULT_TIMELINE_SCALE } from "../../../../../../../hooks/layouts/use-layout-parameters/layout-names.constants";
import { isMetricLayout } from "../../../../../../../hooks/layouts/use-layout-parameters/layout-names.utilities";
import { GROUP_COLUMN } from "../../../../../../layouts/layout-database-table/layout-database-table.constants";
import {
  isComparing,
  pickOfferedGroups,
} from "../../../group-strip/components/event-group-model/event-group-layouts.utilities";
import { DEFAULT_PAGE_SIZE } from "../../../page-strip/page-strip.constants";
import {
  findEventPage,
  toEventFilterInput,
  toEventGroupingInput,
  toEventSelectInput,
} from "../data-api/events-api.utilities";
import { toDays, toRangeDates } from "../data-days/calendar-days.utilities";
import { toSortLevels } from "../data-search/calendar-search.schemas";
import {
  createEventGroupFields,
  getDefaultGrouping,
  resolveEventGrouping,
} from "../data-search/calendar-search.utilities";
import { keepOpenGroups } from "../data-search/open-groups.utilities";
import { listReadGroups } from "../data-search/open-places.utilities";

import { readEveryEvent, toSpanningQuery } from "./calendar-events.utilities";
import { CALENDAR_PAGE_SIZE } from "./calendar-loader.constants";
import { chooseMetrics, readLayoutMetrics } from "./calendar-metrics.utilities";

import type {
  EventFilterGroupInput,
  EventGroupLevelInput,
  FacetFieldsFragment,
} from "../../../../../../../graphql/generated/operations";
import type { LayoutName } from "../../../../../../../hooks/layouts/use-layout-parameters/layout-names.types";
import type { EventFilterQuery } from "../../../filter-strip/components/event-filter-model/event-filters.types";
import type { QuerySortLevel } from "../../../sort-strip/sort-strip.types";
import type { EventsReadQuery, PageData } from "../data-api/events-api.types";
import type { CalendarSearch } from "../data-search/calendar-search.types";
import type { LoadedMetrics } from "./calendar-metrics.types";
import type {
  LoadQueries,
  TableInputs,
  TreeInputs,
} from "./calendar-reads.types";
import type { CalendarEventRecord, DateSpan } from "./calendar-records.types";

// 🌎 Public Functions

/**
 * Reads the period's events: the table's page, or every page of a flat layout's; a month's bars too. None for a layout that reads groups or metrics.
 */
export async function readEvents(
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

  // A layout that reads groups, and the metric layouts, load no events: their groups, or their numbers, are what they draw.
  if (
    isGroupedLayout(search, context.grouping) ||
    isMetricLayout(search.layout)
  ) {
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

  return {
    events: await readEveryEvent(selected, CALENDAR_PAGE_SIZE),
    page: null,
    spanning,
  };
}

/**
 * The filter in both forms, the grouping, and the events' query: what a load asks of the events.
 */
export function resolveQueries(
  search: CalendarSearch,
  context: Readonly<{
    defaultFilter: EventFilterQuery | undefined;
    facets: readonly FacetFieldsFragment[];
    read: DateSpan;
  }>,
): LoadQueries {
  const effectiveFilter = search.filter ?? context.defaultFilter;
  const filter = toEventFilterInput(effectiveFilter);
  const { grouping, isDefaultGrouping } = resolveGrouping(
    search,
    context.facets,
  );

  return {
    effectiveFilter,
    filter,
    grouping,
    selected: toQueries(search, {
      filter,
      grouping,
      isDefaultGrouping,
      layout: search.layout,
      read: context.read,
    }),
  };
}

/**
 * What every layout's tree is planned from, once the catalog names the metrics of a metric layout; and the read of their numbers, started.
 */
export async function resolveTreeInputs(
  search: CalendarSearch,
  context: Readonly<{
    anchor: Date;
    facets: readonly FacetFieldsFragment[];
    filter: EventFilterGroupInput | null;
    grouping: readonly EventGroupLevelInput[];
  }>,
): Promise<{
  inputs: TreeInputs;
  metrics: Promise<LoadedMetrics | null>;
}> {
  const { anchor, facets, filter, grouping } = context;
  const sort = toSortLevels(search.sort);
  const { first, last } = toRangeDates(anchor, search["layout.end"]);
  const days = [first, last] as const;
  const chosen = await chooseMetrics({
    layout: search.layout,
    linked: search["select.metrics"],
    sort,
  });
  // The numbers are read beside the groups, which wait for the names of the metrics alone; the caller waits on both.
  const metrics =
    chosen === null
      ? Promise.resolve(null)
      : readLayoutMetrics({
          chosen,
          compare: search["layout.compare"],
          days,
          filter,
          grouping,
        });

  return {
    inputs: {
      anchor,
      chosen,
      compare: isComparing(search["layout.compare"], grouping),
      days,
      filter,
      grouping,
      open: [
        ...listReadGroups(
          new Set(keepOpenGroups(search.open ?? [])),
          (search.layout ?? "month") === "month",
        ),
      ],
      scale: search["layout.scale"] ?? DEFAULT_TIMELINE_SCALE,
      sort,
      table: resolveTableInputs(search, facets),
    },
    metrics,
  };
}

// 🔏 Private Functions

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
 * What the table's tree is read by: the columns it shows, the colors, the last day, and the page it stands on.
 */
function resolveTableInputs(
  search: CalendarSearch,
  facets: readonly FacetFieldsFragment[],
): TableInputs {
  const picked = search["select.columns"];
  const columnIds =
    picked === undefined || picked.length === 0 ? undefined : picked;

  return {
    columnIds,
    hasColors: search["layout.colors"] !== false,
    lastDay: search["layout.end"],
    pageQuery: {
      limit: search.limit ?? DEFAULT_PAGE_SIZE,
      page: search.page ?? 1,
    },
    shown: [
      GROUP_COLUMN,
      ...resolveColumns(columnIds, createEventGroupFields(facets)),
    ],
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
  return {
    days: toDays(context.read),
    filter: context.filter,
    grouping: toQueriedGrouping(context),
    // The table selects its columns and the tags beneath them, and every tag when colors read them; other layouts select nothing.
    select:
      search.layout === "table"
        ? toEventSelectInput(
            search["select.columns"],
            search["layout.colors"] !== false,
          )
        : undefined,
    sort: toQueriedSort(search),
  };
}
