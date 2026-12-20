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
  EventFilterRuleInput,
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
  const rawFilter = toEventFilterInput(effectiveFilter);
  const filter =
    rawFilter === null || context.facets.length === 0
      ? rawFilter
      : sanitizeFilterGroup(rawFilter, listFacetTags(context.facets));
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
        (search.layout ?? "month") === "month",
      ),
    ],
    ...(previews && previews.length > 0 ? { previews } : {}),
    scale: search["layout.scale"] ?? DEFAULT_TIMELINE_SCALE,
    sort: resolveTreeSort(search.sort, facets, chosen),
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

/** Whether a sort level's tag (if any) is sortable in `sortable`. */
function isAllowedTagSort(
  level: QuerySortLevel,
  sortable: ReadonlySet<string> | undefined,
): boolean {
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

/** Non-derived tag keys in `facets`, optionally restricted to sortable tags. */
function listFacetTags(
  facets: readonly FacetFieldsFragment[],
  requireSortable = false,
): Set<string> {
  const keys = new Set<string>();

  for (const facet of facets) {
    if (facet.isDerived) {
      continue;
    }

    for (const item of [facet, ...facet.values]) {
      if (!requireSortable || item.isSortable) {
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

/** What the table's tree is read by: the columns it shows, the colors, the last day, and the page it stands on. */
function resolveTableInputs(
  search: CalendarSearch,
  facets: readonly FacetFieldsFragment[],
): TableInputs {
  const fields = createEventGroupFields(facets);
  const picked = search["select.columns"];
  const columns = resolveColumns(picked, fields);
  const columnIds =
    picked === undefined || picked.length === 0
      ? undefined
      : facets.length === 0
        ? picked
        : columns.map((column) => column.id);

  return {
    columnIds,
    hasColors: search["layout.colors"] !== false,
    lastDay: search["layout.end"],
    pageQuery: toPageQuery(search),
    shown: [GROUP_COLUMN, ...columns],
  };
}

/** Tree sort levels whose tag is sortable in `facets` and metric is in `chosen`. */
function resolveTreeSort(
  rawSort: CalendarSearch["sort"],
  facets: readonly FacetFieldsFragment[],
  chosen: ChosenMetrics | null,
): QuerySortLevel[] {
  const sortable =
    facets.length === 0 ? undefined : listFacetTags(facets, true);
  const metrics = chosen ? new Set(chosen.readMetrics) : undefined;

  return toSortLevels(rawSort).filter(
    (level) =>
      isAllowedTagSort(level, sortable) &&
      (metrics === undefined ||
        level.sortKey !== "METRIC" ||
        metrics.has(level.metric ?? "")),
  );
}

/** Reconciles a filter group against known tags, dropping empty groups. */
function sanitizeFilterGroup(
  group: EventFilterGroupInput,
  knownTags: ReadonlySet<string>,
): EventFilterGroupInput | null {
  const rules: EventFilterRuleInput[] = [];
  const groups: EventFilterGroupInput[] = [];

  // Plain loops keep recursive filter stacks shallow for callidescope.
  for (const rule of group.rules ?? []) {
    const next = sanitizeFilterRule(rule, knownTags);

    if (next !== null) {
      rules.push(next);
    }
  }

  for (const child of group.groups ?? []) {
    const next = sanitizeFilterGroup(child, knownTags);

    if (next !== null) {
      groups.push(next);
    }
  }

  return toSanitizedGroup(group.combinator, groups, rules);
}

/** Strips unknown tag roots to rules without a field; drops unknown tag number rules. */
function sanitizeFilterRule(
  rule: EventFilterRuleInput,
  knownTags: ReadonlySet<string>,
): EventFilterRuleInput | null {
  const first = rule.path[0] ?? "";

  if (
    !first.startsWith(TAG_FIELD_PREFIX) ||
    knownTags.has(first.slice(TAG_FIELD_PREFIX.length))
  ) {
    return rule;
  }

  return /^(?:HAS|IS)_(?:ALL|ANY|NONE)_OF$/u.test(rule.filterOperator)
    ? { ...rule, path: [] }
    : null;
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

/** The link's sort, which the API applies to the events of every layout, and to the groups of every layout but the metrics. */
function toQueriedSort(
  search: CalendarSearch,
  facets: readonly FacetFieldsFragment[],
): QuerySortLevel[] | undefined {
  const sortable =
    facets.length === 0 ? undefined : listFacetTags(facets, true);
  const levels: QuerySortLevel[] = [];

  // The metric layouts order a metric sort; the API rejects it on events and groups.
  for (const level of toSortLevels(search.sort)) {
    if (level.sortKey !== "METRIC" && isAllowedTagSort(level, sortable)) {
      levels.push(level);
    }
  }

  return levels.length > 0 ? levels : undefined;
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
  const picked = search["select.columns"];
  const columnIds =
    picked === undefined || picked.length === 0 || context.facets.length === 0
      ? picked
      : resolveColumns(picked, createEventGroupFields(context.facets)).map(
          (column) => column.id,
        );

  return {
    days: toDays(context.read),
    filter: context.filter,
    grouping: toQueriedGrouping(context),
    // The table selects its columns and the tags beneath them, and every tag when colors read them; other layouts select nothing.
    select:
      search.layout === "table"
        ? toEventSelectInput(columnIds, search["layout.colors"] !== false)
        : undefined,
    sort: toQueriedSort(search, context.facets),
  };
}

/** Joins reconciled filter groups and rules, or null when both are empty. */
function toSanitizedGroup(
  combinator: EventFilterGroupInput["combinator"],
  groups: readonly EventFilterGroupInput[],
  rules: readonly EventFilterRuleInput[],
): EventFilterGroupInput | null {
  return rules.length + groups.length === 0
    ? null
    : {
        combinator,
        ...(groups.length > 0 ? { groups: [...groups] } : {}),
        ...(rules.length > 0 ? { rules: [...rules] } : {}),
      };
}
