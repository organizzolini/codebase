import { PATH_SEPARATOR } from "../../../calendar-frame/events-api.constants";
import {
  findEventPage,
  toEventFilterInput,
  toEventSelectInput,
} from "../../../calendar-frame/events-api.utilities";
import { keepOpenGroups } from "../../../calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-query/open-groups.utilities";
import { listReadGroups } from "../../../calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-query/open-places.utilities";
import {
  toDays,
  toRangeDates,
} from "../../../calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities";
import {
  readDateView,
  readRules,
} from "../../../query-bar/components/date-facet/date-facet.utilities";
import {
  createEventGroupFields,
  defaultGroup,
  isDefaultGroup,
} from "../../../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";
import { DEFAULT_TIMELINE_SCALE } from "../../../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.constants";
import {
  isEdgesLayout,
  isMetricLayout,
} from "../../../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.utilities";
import {
  isLinkComparing,
  toOfferedGrouping,
} from "../../../query-bar/hooks/use-group-query/event-group-layouts.utilities";
import {
  METRIC_SORT_PATTERN,
  SORT_KEYS,
} from "../../../query-bar/query-string.constants";
import {
  readDisplay,
  readSelectedColumns,
} from "../../../query-bar/query-string.utilities";
import {
  keepEdgeEvents,
  readEveryEvent,
} from "../layout-calendar/hooks/use-layout-calendar/calendar-events.utilities";

import {
  CALENDAR_PAGE_SIZE,
  DEFAULT_PAGE_SIZE,
  DRAWN_PLACES,
} from "./calendar-reads.constants";
import { resolveColumns } from "./components/layout-database-table/hooks/use-table/hooks/use-table-columns/use-table-columns.utilities";
import {
  BASE_COLUMNS,
  GROUP_COLUMN,
} from "./components/layout-database-table/layout-database-table.constants";

import type {
  FacetFieldsFragment,
  SortLevelInput,
} from "../../../../graphql/generated/operations";
import type {
  CalendarEventRecord,
  DateSpan,
  EventFilterGroupInput,
  EventGrouping,
  EventsReadQuery,
  PageData,
  PageQuery,
} from "../../../calendar-frame/events-api.types";
import type { ChosenMetrics } from "../../../calendar-page/components/index-calendar/components/calendar-providers/components/metric-catalog-provider/calendar-metrics.types";
import type { CalendarSearch } from "../../../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.types";
import type { LayoutName } from "../../../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.types";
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
    grouping: EventGrouping;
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
  const effectiveFilter = readRules(search.filter);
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
    grouping: EventGrouping;
  }>,
): TreeInputs {
  const { anchor, chosen, facets, filter, grouping } = context;
  const groupableParents = listPreviewKeys(facets);
  const previews = search.layout === "charts" ? groupableParents : undefined;

  return {
    anchor,
    chosen,
    compare: isLinkComparing(search.display, grouping),
    ...toDayInputs(search, anchor),
    filter,
    ...(isDefaultOfData(grouping, facets) ? { groupableParents } : {}),
    grouping,
    open: [
      ...listReadGroups(
        new Set(keepOpenGroups(search.open ?? [])),
        DRAWN_PLACES[search.layout ?? "calendar-month"],
      ),
    ],
    ...(previews && previews.length > 0 ? { previews } : {}),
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
  { field }: SortLevelInput,
  sortable: ReadonlySet<string> | undefined,
  metrics: readonly string[] | undefined,
): boolean {
  if (METRIC_SORT_PATTERN.test(field)) {
    return metrics?.includes(field) ?? true;
  }

  return SORT_KEYS.has(field) || (sortable?.has(field) ?? true);
}

/** Whether facets are present and the grouping is their default. */
function isDefaultOfData(
  grouping: EventGrouping,
  facets: readonly FacetFieldsFragment[],
): boolean {
  return (
    facets.length > 0 &&
    isDefaultGroup(grouping, defaultGroup(createEventGroupFields(facets)))
  );
}

/** Whether the layout draws a tree of groups the loader read: table, timeline, month, charts, totals. */
function isGroupedLayout(
  search: CalendarSearch,
  grouping: EventGrouping,
): boolean {
  return (
    (search.layout === undefined ||
      search.layout === "table" ||
      search.layout === "timeline" ||
      search.layout === "calendar-month" ||
      isMetricLayout(search.layout)) &&
    grouping.length > 0
  );
}

/** The grouping without the slugs that no date group or tag answers to. */
function keepKnownSlugs(
  grouping: EventGrouping = [],
  facets: readonly FacetFieldsFragment[],
): EventGrouping {
  if (facets.length === 0) {
    return grouping;
  }

  const known = listFacetTags(facets);

  for (const facet of facets) {
    // A date group's slug is its facet id with an underscore.
    if (facet.isDerived) known.add(facet.id.replace("-", "_"));
  }

  const kept: string[][] = [];

  // Loops rather than callbacks keep the call stacks shallow.
  for (const level of grouping) {
    const slugs = level.filter((slug) => known.has(slug));

    if (slugs.length > 0) kept.push(slugs);
  }

  return kept;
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

/** The grouping for any view: the link's, else the default. */
function resolveGrouping(
  search: CalendarSearch,
  facets: readonly FacetFieldsFragment[],
): {
  grouping: EventGrouping;
  isDefaultGrouping: boolean;
} {
  const fields = createEventGroupFields(facets);
  const offered =
    search.layout === undefined
      ? search.group
      : toOfferedGrouping(search.group ?? [], search.layout);
  const named = keepKnownSlugs(offered, facets);
  const standard = defaultGroup(fields);
  const grouping = named.length > 0 ? named : standard;

  return { grouping, isDefaultGrouping: isDefaultGroup(grouping, standard) };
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
    if (allowed.has(id)) {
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
): SortLevelInput[] {
  const sortable =
    facets.length === 0 ? undefined : listFacetTags(facets, "isSortable");
  const metrics = chosen === false ? [] : chosen?.readMetrics;
  const kept: SortLevelInput[] = [];

  for (const level of rawSort ?? []) {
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
    readSelectedColumns(search.select),
    facets,
  );

  return {
    columnIds,
    hasColors: readDisplay(search.display).colors,
    lastDay: readDateView(search.filter, search.layout).lastDay,
    pageQuery: toPageQuery(search),
    shown: [
      GROUP_COLUMN,
      ...resolveColumns(columnIds, createEventGroupFields(facets)),
    ],
  };
}

/** The days the reads cover, and the timeline's scale over them. */
function toDayInputs(
  search: Readonly<CalendarSearch>,
  anchor: Date,
): Pick<TreeInputs, "days" | "scale"> {
  const view = readDateView(search.filter, search.layout);
  const { first, last } = toRangeDates(anchor, view.lastDay);

  return { days: [first, last], scale: view.scale ?? DEFAULT_TIMELINE_SCALE };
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
    grouping: EventGrouping;
    isDefaultGrouping: boolean;
    layout: LayoutName | undefined;
  }>,
): EventGrouping {
  const { grouping, isDefaultGrouping, layout } = context;
  const isSectioned =
    layout === "timeline" || layout === "table" || isMetricLayout(layout);

  return isDefaultGrouping && layout !== undefined && !isSectioned
    ? grouping.slice(0, 1)
    : grouping;
}

/** The events query a view reads: the period, the filter, grouping and sort, and the columns selected. */
function toQueries(
  search: CalendarSearch,
  context: Readonly<{
    facets: readonly FacetFieldsFragment[];
    filter: EventsReadQuery["filter"];
    grouping: EventGrouping;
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
              readSelectedColumns(search.select),
              context.facets,
            ),
            readDisplay(search.display).colors,
          )
        : undefined,
    sort: sort.length > 0 ? sort : undefined,
  };
}
