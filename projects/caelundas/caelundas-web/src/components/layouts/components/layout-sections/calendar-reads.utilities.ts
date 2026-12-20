import {
  findEventPage,
  toEventFilterInput,
  toEventGroupingInput,
  toEventSelectInput,
} from "../../../calendar-frame/events-api.utilities";
import { keepOpenGroups } from "../../../calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-query/open-groups.utilities";
import { listReadGroups } from "../../../calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-query/open-places.utilities";
import {
  toDays,
  toRangeDates,
} from "../../../calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities";
import {
  isComparing,
  pickOfferedGroups,
} from "../../../query-bar/components/group-strip/hooks/use-group-query/event-group-layouts.utilities";
import { ALL_TAGS_FIELD } from "../../../query-bar/components/group-strip/hooks/use-group-query/event-groups.constants";
import { toSortLevels } from "../../../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas";
import {
  createEventGroupFields,
  getDefaultGrouping,
  resolveEventGrouping,
} from "../../../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";
import { DEFAULT_TIMELINE_SCALE } from "../../../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.constants";
import { isMetricLayout } from "../../../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.utilities";
import { DEFAULT_PAGE_SIZE } from "../../../query-bar/components/layout-strips/components/page-strip/page-strip.constants";
import {
  readEveryEvent,
  toSpanningQuery,
} from "../layout-calendar/hooks/use-layout-calendar/calendar-events.utilities";

import { CALENDAR_PAGE_SIZE } from "./calendar-reads.constants";
import { resolveColumns } from "./components/layout-database-table/hooks/use-table/hooks/use-table-columns/use-table-columns.utilities";
import { GROUP_COLUMN } from "./components/layout-database-table/layout-database-table.constants";

import type { FacetFieldsFragment } from "../../../../graphql/generated/operations";
import type {
  CalendarEventRecord,
  DateSpan,
  EventFilterGroupInput,
  EventGroupLevelInput,
  EventsReadQuery,
  PageData,
  PageQuery,
} from "../../../calendar-frame/events-api.types";
import type { ChosenMetrics } from "../../../calendar-page/components/index-calendar/components/calendar-providers/components/metric-catalog-provider/calendar-metrics.types";
import type { CalendarSearch } from "../../../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.types";
import type { LayoutName } from "../../../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.types";
import type { QuerySortLevel } from "../../../query-bar/components/sort-strip/sort-strip.types";
import type {
  LoadQueries,
  TableInputs,
  TreeInputs,
} from "./calendar-reads.types";

// 🌎 Public Functions

/**
 * Reads the period's events: the table's page, or every page of a flat layout; a month's bars too.
 */
export async function readEvents(
  search: CalendarSearch,
  selected: EventsReadQuery,
  context: Readonly<{
    anchor: Date;
    grouping: readonly EventGroupLevelInput[];
    signal?: AbortSignal | undefined;
    visible: DateSpan;
  }>,
): Promise<{
  events: CalendarEventRecord[];
  page: null | PageData;
  spanning: CalendarEventRecord[];
}> {
  if (search.layout === "skyfield") {
    return {
      events: await readEveryEvent(
        selected,
        CALENDAR_PAGE_SIZE,
        context.signal,
      ),
      page: null,
      spanning: [],
    };
  }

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
          context.signal,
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
        page: toPageQuery(search),
      })),
      spanning,
    };
  }

  return {
    events: await readEveryEvent(selected, CALENDAR_PAGE_SIZE, context.signal),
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
    facets: readonly FacetFieldsFragment[];
    read: DateSpan;
  }>,
): LoadQueries {
  const effectiveFilter = search.filter;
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
 * What every layout's tree is planned from: the days, the open groups and the table's inputs, with the metrics chosen.
 */
export function resolveTreeInputs(
  search: CalendarSearch,
  context: Readonly<{
    anchor: Date;
    chosen: ChosenMetrics | null;
    facets: readonly FacetFieldsFragment[];
    filter: EventFilterGroupInput | null;
    grouping: readonly EventGroupLevelInput[];
  }>,
): TreeInputs {
  const { anchor, chosen, facets, filter, grouping } = context;
  const { first, last } = toRangeDates(anchor, search["layout.end"]);
  const groupableParents = listPreviewKeys(facets);
  const previews = search.layout === "charts" ? groupableParents : undefined;

  return {
    anchor,
    chosen,
    compare: isComparing(search["layout.compare"], grouping),
    days: [first, last],
    filter,
    ...(needsGroupableParents(facets, grouping) ? { groupableParents } : {}),
    grouping,
    open: [
      ...listReadGroups(
        new Set(keepOpenGroups(search.open ?? [])),
        (search.layout ?? "month") === "month",
      ),
    ],
    ...(previews && previews.length > 0 ? { previews } : {}),
    scale: search["layout.scale"] ?? DEFAULT_TIMELINE_SCALE,
    sort: toSortLevels(search.sort),
    table: resolveTableInputs(search, facets),
  };
}

// 🔏 Private Functions

/**
 * Adds groupable parent tag keys from one non-derived facet into `keys`.
 */
function collectFacetPreviewKeys(
  facet: FacetFieldsFragment,
  keys: Set<string>,
): void {
  const groupable: FacetFieldsFragment["values"] = [];
  const parentPaths = new Set<string>();

  for (const value of facet.values) {
    if (value.isGroupable) {
      groupable.push(value);

      const slash = value.path.lastIndexOf(" / ");

      parentPaths.add(slash > 0 ? value.path.slice(0, slash) : "");
    }
  }

  if (facet.isGroupable && parentPaths.has("")) {
    keys.add(facet.id);
  }

  for (const value of groupable) {
    if (parentPaths.has(value.path)) {
      keys.add(value.id);
    }
  }
}

/**
 * Whether the layout draws a tree of groups the loader read: table, timeline, month, charts, totals.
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
 * Tag keys from `facets` that are groupable and have at least one child tag.
 */
function listPreviewKeys(facets: readonly FacetFieldsFragment[]): string[] {
  const keys = new Set<string>();

  for (const facet of facets) {
    if (!facet.isDerived) {
      collectFacetPreviewKeys(facet, keys);
    }
  }

  return [...keys];
}

/**
 * Whether facets are present and any grouping level uses default `tag:*`.
 */
function needsGroupableParents(
  facets: readonly FacetFieldsFragment[],
  grouping: readonly EventGroupLevelInput[],
): boolean {
  if (facets.length === 0) {
    return false;
  }

  for (const level of grouping) {
    if (level.field === ALL_TAGS_FIELD) {
      return true;
    }
  }

  return false;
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
    pageQuery: toPageQuery(search),
    shown: [
      GROUP_COLUMN,
      ...resolveColumns(columnIds, createEventGroupFields(facets)),
    ],
  };
}

/**
 * The page of a list the link asks for: the rows a page holds, and which.
 */
function toPageQuery(search: CalendarSearch): PageQuery {
  return {
    limit: search.limit ?? DEFAULT_PAGE_SIZE,
    page: search.page ?? 1,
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
