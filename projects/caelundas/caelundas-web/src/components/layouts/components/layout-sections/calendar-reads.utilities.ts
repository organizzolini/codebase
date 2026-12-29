import { ZodError } from "zod";

import { readDates, readRules } from "@codebase/presentation";

import {
  findEventPage,
  toEventSelectInput,
} from "../../../calendar-frame/events-api.utilities";
import { keepOpenGroups } from "../../../calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-query/open-groups.utilities";
import { listReadGroups } from "../../../calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-query/open-places.utilities";
import {
  countSentNodes,
  listClauses,
  toEventFilterInput,
} from "../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/calendar-events-api.utilities";
import {
  toDays,
  toRangeDates,
} from "../../../calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities";
import { isLinkComparing } from "../../../query-bar/hooks/use-group-query/event-group-layouts.utilities";
import { createEventGroupFields } from "../../../query-bar/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";
import { readDateView } from "../../../query-bar/hooks/use-layout-parameters/hooks/use-layout/date-rules.utilities";
import { DEFAULT_TIMELINE_SCALE } from "../../../query-bar/hooks/use-layout-parameters/layout-names.constants";
import {
  isEdgesLayout,
  isMetricLayout,
  isPagedLayout,
} from "../../../query-bar/hooks/use-layout-parameters/layout-names.utilities";
import { FILTER_NODE_LIMIT } from "../../../query-bar/query-string.constants";
import {
  defaultGroup,
  defaultPage,
  isDefaultGroup,
  readDisplay,
  readSelectedColumns,
} from "../../../query-bar/query-string.utilities";
import {
  keepEdgeEvents,
  readEveryEvent,
} from "../layout-calendar/hooks/use-layout-calendar/calendar-events.utilities";
import { dropMetricSorts } from "../layout-database-metrics/hooks/use-metric-catalog/use-metric-catalog.utilities";

import { CALENDAR_PAGE_SIZE, DRAWN_PLACES } from "./calendar-reads.constants";
import { resolveColumns } from "./components/layout-database-table/hooks/use-table/hooks/use-table-columns/use-table-columns.utilities";
import { GROUP_COLUMN } from "./components/layout-database-table/layout-database-table.constants";

import type {
  CalendarEventRecord,
  DateSpan,
  EventsReadQuery,
  FacetFieldsFragment,
  LevelsGrouping,
  PageData,
  PageQuery,
} from "../../../calendar-frame/events-api.types";
import type { CalendarSearch } from "../../../query-bar/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.types";
import type { LayoutName } from "../../../query-bar/hooks/use-layout-parameters/layout-names.types";
import type { ChosenMetrics } from "../layout-database-metrics/hooks/use-metric-values/calendar-metrics.types";
import type { MetricCatalog } from "../layout-database-metrics/layout-database-metrics.types";
import type {
  LoadQueries,
  TableInputs,
  TreeInputs,
} from "./calendar-reads.types";
import type { QueryFilterNode } from "@codebase/presentation";
import type { QueryClient } from "@tanstack/react-query";

// 🌎 Public Functions

/**
 * Reads the period's events: the table's or list's page, or every page of a flat layout; none for a grouped or metric one.
 */
export async function readEvents(
  client: QueryClient,
  search: CalendarSearch,
  context: Readonly<{
    grouping: LevelsGrouping;
    selected: EventsReadQuery;
    signal?: AbortSignal | undefined;
    visible: DateSpan;
  }>,
): Promise<{ events: CalendarEventRecord[]; page: null | PageData }> {
  const { selected, signal } = context;
  const paging = { signal, size: CALENDAR_PAGE_SIZE };

  if (search.layout === "skyfield") {
    return {
      events: await readEveryEvent(client, selected, paging),
      page: null,
    };
  }

  // A layout that reads groups, and the metric layouts, load no events: their groups, or their numbers, are what they draw.
  if (isLoadedWithoutEvents(search, context.grouping)) {
    return { events: [], page: null };
  }

  if (isPagedLayout(search.layout)) {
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
 * Refuses the link as a broken one, its fault under the parameter it is in.
 */
export function refuseLink(parameter: string, message: string): never {
  throw new Error(message, {
    cause: new ZodError([{ code: "custom", message, path: [parameter] }]),
  });
}

/**
 * The filter in both forms, the grouping, and the events' query: what a load asks of the events.
 */
export function resolveQueries(
  search: CalendarSearch,
  context: Readonly<{
    catalog: Readonly<MetricCatalog>;
    facets: readonly FacetFieldsFragment[];
    read: DateSpan;
  }>,
): LoadQueries {
  const effectiveFilter = readRules(search.filtering?.rules);
  const filter = toEventFilterInput(effectiveFilter);
  const { grouping, isDefaultGrouping } = resolveGrouping(
    search,
    context.facets,
  );

  refuseWideFilter(filter);
  refuseRepeatedGroup(search.grouping?.levels ?? [], context.facets);

  return {
    effectiveFilter,
    filter,
    grouping,
    selected: toQueries(search, {
      catalog: context.catalog,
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
    catalog: Readonly<MetricCatalog>;
    chosen: ChosenMetrics | null;
    facets: readonly FacetFieldsFragment[];
    filter: null | QueryFilterNode;
    grouping: LevelsGrouping;
  }>,
): TreeInputs {
  const { anchor, catalog, chosen, facets, filter, grouping } = context;

  return {
    anchor,
    chosen,
    compare: isLinkComparing(search.display, grouping.levels),
    ...toDayInputs(search, anchor),
    filter,
    grouping,
    open: [
      ...listReadGroups(
        new Set(keepOpenGroups(search.open ?? [])),
        DRAWN_PLACES[search.layout ?? "calendar-month"],
      ),
    ],
    // The client orders the groups of a metric layout by its metric sorts.
    sort: dropMetricSorts(catalog, search.sorting?.levels ?? []),
    table: resolveTableInputs(search, facets),
  };
}

// 🔏 Private Functions

/** Whether the layout draws a tree of groups the loader read: all but the week, day and skyfield. */
function isGroupedLayout(
  search: CalendarSearch,
  grouping: LevelsGrouping,
): boolean {
  return (
    (search.layout === undefined ||
      isPagedLayout(search.layout) ||
      search.layout === "timeline" ||
      search.layout === "calendar-month" ||
      search.layout === "calendar-year" ||
      isMetricLayout(search.layout)) &&
    grouping.levels.length > 0
  );
}

/** Whether the layout loads no events, drawing groups or metrics. */
function isLoadedWithoutEvents(
  search: CalendarSearch,
  grouping: LevelsGrouping,
): boolean {
  return isGroupedLayout(search, grouping) || isMetricLayout(search.layout);
}

/** Refuses a level naming an earlier level's attribute, as one of its values does. */
function refuseRepeatedGroup(
  levels: readonly string[],
  facets: readonly FacetFieldsFragment[],
): void {
  const fieldByValue = new Map<string, string>();

  for (const field of createEventGroupFields(facets)) {
    for (const { id } of field.values) fieldByValue.set(id, field.id);
  }

  const named = new Set<string>();

  for (const level of levels) {
    const field = fieldByValue.get(level) ?? level;

    if (named.has(field)) {
      refuseLink(
        "grouping",
        "Each group level names one attribute of its own.",
      );
    }

    named.add(field);
  }
}

/** Refuses a filter of more rules and values than a link may hold. */
function refuseWideFilter(filter: null | QueryFilterNode): void {
  if (countSentNodes({ and: listClauses(filter) }) > FILTER_NODE_LIMIT) {
    refuseLink(
      "filtering",
      `A filter holds at most ${FILTER_NODE_LIMIT} rules and values.`,
    );
  }
}

/** The grouping for any view: the link's as written, else the default. */
function resolveGrouping(
  search: CalendarSearch,
  facets: readonly FacetFieldsFragment[],
): {
  grouping: LevelsGrouping;
  isDefaultGrouping: boolean;
} {
  const standard = defaultGroup(createEventGroupFields(facets));
  const grouping = search.grouping?.levels.length ? search.grouping : standard;

  return { grouping, isDefaultGrouping: isDefaultGroup(grouping, standard) };
}

/** What the table's tree is read by: the columns it shows, the colors, the last day, and the page it stands on. */
function resolveTableInputs(
  search: CalendarSearch,
  facets: readonly FacetFieldsFragment[],
): TableInputs {
  const columnIds = readSelectedColumns(search.selecting);

  return {
    columnIds,
    hasColors: readDisplay(search.display).colors,
    lastDay: readDateView(readDates(search.filtering?.rules), search.layout)
      .lastDay,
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
  const view = readDateView(readDates(search.filtering?.rules), search.layout);
  const { first, last } = toRangeDates(anchor, view.lastDay);

  return { days: [first, last], scale: view.scale ?? DEFAULT_TIMELINE_SCALE };
}

/** The page of a list the link asks for: the rows a page holds, and which. */
function toPageQuery(search: CalendarSearch): PageQuery {
  return search.pagination ?? defaultPage();
}

/** The grouping the API reads: the default's first field alone on the month, week and day, which only color by it. */
function toQueriedGrouping(
  context: Readonly<{
    grouping: LevelsGrouping;
    isDefaultGrouping: boolean;
    layout: LayoutName | undefined;
  }>,
): LevelsGrouping {
  const { grouping, isDefaultGrouping, layout } = context;
  const isSectioned =
    layout === "timeline" || isPagedLayout(layout) || isMetricLayout(layout);

  return isDefaultGrouping && layout !== undefined && !isSectioned
    ? { levels: grouping.levels.slice(0, 1) }
    : grouping;
}

/** The events query a view reads: the period, the filter, grouping and sort, and the columns selected. */
function toQueries(
  search: CalendarSearch,
  context: Readonly<{
    catalog: Readonly<MetricCatalog>;
    facets: readonly FacetFieldsFragment[];
    filter: EventsReadQuery["filter"];
    grouping: LevelsGrouping;
    isDefaultGrouping: boolean;
    layout: LayoutName | undefined;
    read: DateSpan;
  }>,
): EventsReadQuery {
  // The metric layouts order a metric sort; the API rejects it on events and ungrouped reads.
  const sort = dropMetricSorts(context.catalog, search.sorting?.levels ?? []);

  return {
    days: toDays(context.read),
    filter: context.filter,
    grouping: toQueriedGrouping(context),
    // The table selects its columns and their values, and every attribute when colors read them; other layouts select nothing.
    select: isPagedLayout(search.layout)
      ? toEventSelectInput(
          readSelectedColumns(search.selecting),
          readDisplay(search.display).colors,
        )
      : undefined,
    sort: sort.length > 0 ? sort : undefined,
  };
}
