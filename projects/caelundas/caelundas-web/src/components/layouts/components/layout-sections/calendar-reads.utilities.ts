import { PATH_SEPARATOR } from "../../../calendar-frame/events-api.constants";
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
import { TAG_FIELD_PREFIX } from "../../../query-bar/components/filter-strip/hooks/use-filter-query/event-filters.constants";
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
import {
  isEdgesLayout,
  isMetricLayout,
} from "../../../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.utilities";
import { DEFAULT_PAGE_SIZE } from "../../../query-bar/components/layout-strips/components/page-strip/page-strip.constants";
import {
  keepEdgeEvents,
  readEveryEvent,
} from "../layout-calendar/hooks/use-layout-calendar/calendar-events.utilities";

import { CALENDAR_PAGE_SIZE, DRAWN_PLACES } from "./calendar-reads.constants";
import { resolveColumns } from "./components/layout-database-table/hooks/use-table/hooks/use-table-columns/use-table-columns.utilities";
import {
  BASE_COLUMNS,
  GROUP_COLUMN,
} from "./components/layout-database-table/layout-database-table.constants";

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
import type { QueryClient } from "@tanstack/react-query";

// 🌎 Public Functions

/**
 * Reads the period's events: the table's page, or every page of a flat layout; none for a grouped or metric one.
 */
export async function readEvents(
  client: QueryClient,
  search: CalendarSearch,
  context: Readonly<{
    grouping: readonly EventGroupLevelInput[];
    selected: EventsReadQuery;
    signal?: AbortSignal | undefined;
    visible: DateSpan;
  }>,
): Promise<{ events: CalendarEventRecord[]; page: null | PageData }> {
  const { selected, signal } = context;
  const paging = { limit: CALENDAR_PAGE_SIZE, signal };

  if (search.layout === "skyfield") {
    return {
      events: await readEveryEvent(client, selected, paging),
      page: null,
    };
  }

  // A layout that reads groups, and the metric layouts, load no events: their groups, or their numbers, are what they draw.
  if (
    isGroupedLayout(search, context.grouping) ||
    isMetricLayout(search.layout)
  ) {
    return { events: [], page: null };
  }

  if (search.layout === "table") {
    return findEventPage(
      client,
      {
        ...selected,
        days: toDays(context.visible),
        page: toPageQuery(search),
      },
      signal,
    );
  }

  // A week or day holds the events that start or end on its shown days; the events running through them are drawn by their groups.
  if (isEdgesLayout(search.layout)) {
    const days = toDays(context.visible);

    return {
      events: keepEdgeEvents(
        await readEveryEvent(
          client,
          { ...selected, days, edgesOnly: true },
          paging,
        ),
        days,
      ),
      page: null,
    };
  }

  return {
    events: await readEveryEvent(client, selected, paging),
    page: null,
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
  const filter = toEventFilterInput(
    effectiveFilter,
    context.facets.length === 0 ? undefined : listFacetTags(context.facets),
  );
  const { grouping, isDefaultGrouping } = resolveGrouping(
    search,
    context.facets,
  );

  return {
    effectiveFilter,
    filter,
    grouping,
    selected: toQueries(search, {
      facets: context.facets,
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
        DRAWN_PLACES[search.layout ?? "month"],
      ),
    ],
    ...(previews && previews.length > 0 ? { previews } : {}),
    scale: search["layout.scale"] ?? DEFAULT_TIMELINE_SCALE,
    sort: resolveSortLevels(search.sort, facets, chosen),
    table: resolveTableInputs(search, facets),
  };
}

// 🔏 Private Functions

/** Adds groupable parent tag keys from one non-derived facet into `keys`. */
function collectFacetPreviewKeys(
  facet: FacetFieldsFragment,
  keys: Set<string>,
): void {
  const groupable: FacetFieldsFragment["values"] = [];
  const parentPaths = new Set<string>();

  for (const value of facet.values) {
    if (value.isGroupable) {
      groupable.push(value);

      const last = value.path.lastIndexOf(PATH_SEPARATOR);

      parentPaths.add(last > 0 ? value.path.slice(0, last) : "");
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

/** Whether a sort level's tag and metric are permitted by `sortable` and `metrics`. */
function isAllowedSort(
  level: QuerySortLevel,
  sortable: ReadonlySet<string> | undefined,
  metrics: readonly string[] | undefined,
): boolean {
  if (
    metrics !== undefined &&
    level.sortKey === "METRIC" &&
    !metrics.includes(level.metric ?? "")
  ) {
    return false;
  }

  return (
    sortable === undefined ||
    level.sortKey !== "TAG" ||
    !level.tag ||
    sortable.has(level.tag.replace(TAG_FIELD_PREFIX, ""))
  );
}

/** Whether the layout draws a tree of groups the loader read: table, timeline, month, charts, totals. */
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

/** Non-derived tag keys in `facets`, optionally restricted by a menu flag. */
function listFacetTags(
  facets: readonly FacetFieldsFragment[],
  flag?: "isSelectable" | "isSortable",
): Set<string> {
  const keys = new Set<string>();

  for (const facet of facets) {
    if (facet.isDerived) {
      continue;
    }

    for (const item of [facet, ...facet.values]) {
      if (flag === undefined || item[flag]) {
        keys.add(item.id);
      }
    }
  }

  return keys;
}

/** Tag keys from `facets` that are groupable and have at least one child tag. */
function listPreviewKeys(facets: readonly FacetFieldsFragment[]): string[] {
  const keys = new Set<string>();

  for (const facet of facets) {
    if (!facet.isDerived) {
      collectFacetPreviewKeys(facet, keys);
    }
  }

  return [...keys];
}

/** Whether facets are present and any grouping level uses default `tag:*`. */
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

/** The grouping for any view: offered levels the data has fields for, else every tag root. */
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

/** Keeps base columns and known selectable tag columns for API queries when `facets` are loaded. */
function resolveSelectableColumnIds(
  picked: readonly string[] | undefined,
  facets: readonly FacetFieldsFragment[],
): readonly string[] | undefined {
  if (picked === undefined || picked.length === 0) {
    return undefined;
  }

  if (facets.length === 0) {
    return picked;
  }

  const allowed = listFacetTags(facets, "isSelectable");

  for (const column of BASE_COLUMNS) {
    allowed.add(column.id);
  }

  const kept = new Set<string>();

  for (const id of picked) {
    if (allowed.has(id.replace(TAG_FIELD_PREFIX, ""))) {
      kept.add(id);
    }
  }

  return [...kept];
}

/** Sort levels whose tag is sortable in `facets` and metric is allowed by `chosen` (`false` drops all metric sorts). */
function resolveSortLevels(
  rawSort: CalendarSearch["sort"],
  facets: readonly FacetFieldsFragment[],
  chosen: ChosenMetrics | false | null,
): QuerySortLevel[] {
  const sortable =
    facets.length === 0 ? undefined : listFacetTags(facets, "isSortable");
  const metrics = chosen === false ? [] : chosen?.readMetrics;
  const kept: QuerySortLevel[] = [];

  for (const level of toSortLevels(rawSort)) {
    if (isAllowedSort(level, sortable, metrics)) {
      kept.push(level);
    }
  }

  return kept;
}

/** What the table's tree is read by: the columns it shows, the colors, the last day, and the page it stands on. */
function resolveTableInputs(
  search: CalendarSearch,
  facets: readonly FacetFieldsFragment[],
): TableInputs {
  const columnIds = resolveSelectableColumnIds(
    search["select.columns"],
    facets,
  );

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

/** The page of a list the link asks for: the rows a page holds, and which. */
function toPageQuery(search: CalendarSearch): PageQuery {
  return {
    limit: search.limit ?? DEFAULT_PAGE_SIZE,
    page: search.page ?? 1,
  };
}

/** The grouping the API reads: the default's first root alone on the month, week and day, which only color by it. */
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

/** The events query a view reads: the period, the filter, grouping and sort, and the columns selected. */
function toQueries(
  search: CalendarSearch,
  context: Readonly<{
    facets: readonly FacetFieldsFragment[];
    filter: EventsReadQuery["filter"];
    grouping: readonly EventGroupLevelInput[];
    isDefaultGrouping: boolean;
    layout: LayoutName | undefined;
    read: DateSpan;
  }>,
): EventsReadQuery {
  // The metric layouts order a metric sort; the API rejects it on events and ungrouped reads.
  const sort = resolveSortLevels(search.sort, context.facets, false);

  return {
    days: toDays(context.read),
    filter: context.filter,
    grouping: toQueriedGrouping(context),
    // The table selects its columns and the tags beneath them, and every tag when colors read them; other layouts select nothing.
    select:
      search.layout === "table"
        ? toEventSelectInput(
            resolveSelectableColumnIds(
              search["select.columns"],
              context.facets,
            ),
            search["layout.colors"] !== false,
          )
        : undefined,
    sort: sort.length > 0 ? sort : undefined,
  };
}
