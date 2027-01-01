import { ZodError } from "zod";

import { readDates, readRules } from "@codebase/presentation";

import {
  findEventPage,
  readShared,
} from "../../../calendar-frame/events-api.utilities";
import {
  countSentNodes,
  listClauses,
  toEventFilterInput,
} from "../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-facets/calendar-events-api.utilities";
import {
  toDays,
  toRangeDates,
  toSunday,
} from "../../../calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities";
import { isLinkComparing } from "../../../query-bar/hooks/use-group-query/event-group-layouts.utilities";
import { createEventGroupFields } from "../../../query-bar/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";
import { readDateView } from "../../../query-bar/hooks/use-layout-parameters/hooks/use-layout/date-rules.utilities";
import { DEFAULT_TIMELINE_SCALE } from "../../../query-bar/hooks/use-layout-parameters/layout-names.constants";
import {
  isHourLayout,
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
  toEventSelectInput,
} from "../../../query-bar/query-string.utilities";
import {
  keepShownEvents,
  readEveryEvent,
  weekEventsOptions,
} from "../layout-calendar/hooks/use-layout-calendar/calendar-events.utilities";
import { dropMetricSorts } from "../layout-database-metrics/hooks/use-metric-catalog/use-metric-catalog.utilities";

import { CALENDAR_PAGE_SIZE } from "./calendar-reads.constants";
import { resolveColumns } from "./components/layout-database-table/hooks/use-table/use-table.utilities";
import { GROUP_COLUMN } from "./components/layout-database-table/layout-database-table.constants";

import type {
  CalendarEventRecord,
  DateSpan,
  EventsReadQuery,
  FacetsGrouping,
  PageData,
  PageQuery,
  ValuedAttribute,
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
 * Reads the period's events: a paged layout's page, or every page of a flat layout; none for a grouped or metric one.
 */
export async function readEvents(
  client: QueryClient,
  search: CalendarSearch,
  context: Readonly<{
    grouping: FacetsGrouping;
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

  if (isHourLayout(search.layout)) {
    const days = toDays(context.visible);
    // The week's events, which its layout reads too, with its neighbors'.
    const week = weekEventsOptions(client, {
      filter: selected.filter,
      sort: selected.sort,
      sunday: toSunday(days[0]),
    });

    return {
      events: keepShownEvents(await readShared(client, week, signal), days),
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
    read: DateSpan;
    valuedAttributes: readonly ValuedAttribute[];
  }>,
): LoadQueries {
  const effectiveFilter = readRules(search.filtering?.rules);
  const filter = toEventFilterInput(effectiveFilter);
  const { grouping, isDefaultGrouping } = resolveGrouping(
    search,
    context.valuedAttributes,
  );

  refuseWideFilter(filter);
  refuseRepeatedGroup(search.grouping?.facets ?? [], context.valuedAttributes);

  return {
    effectiveFilter,
    filter,
    grouping,
    selected: toQueries(search, {
      catalog: context.catalog,
      filter,
      grouping,
      isDefaultGrouping,
      layout: search.layout,
      read: context.read,
      valuedAttributes: context.valuedAttributes,
    }),
  };
}

/**
 * What every layout's tree is planned from: the days and the table's inputs, with the metrics chosen.
 */
export function resolveTreeInputs(
  search: CalendarSearch,
  context: Readonly<{
    anchor: Date;
    catalog: Readonly<MetricCatalog>;
    chosen: ChosenMetrics | null;
    filter: null | QueryFilterNode;
    grouping: FacetsGrouping;
    valuedAttributes: readonly ValuedAttribute[];
  }>,
): TreeInputs {
  const { anchor, catalog, chosen, filter, grouping, valuedAttributes } =
    context;

  return {
    anchor,
    chosen,
    compare: isLinkComparing(search.display, grouping.facets),
    ...toDayInputs(search, anchor),
    filter,
    grouping,
    // The client orders the groups of a metric layout by its metric sorts.
    sort: dropMetricSorts(catalog, search.sorting?.facets ?? []),
    table: resolveTableInputs(search, valuedAttributes),
  };
}

// 🔏 Private Functions

/** Whether the layout draws a tree of groups the loader read: all but the week, day and skyfield. */
function isGroupedLayout(
  search: CalendarSearch,
  grouping: FacetsGrouping,
): boolean {
  return (
    (search.layout === undefined ||
      isPagedLayout(search.layout) ||
      search.layout === "timeline" ||
      search.layout === "calendar-month" ||
      search.layout === "calendar-year" ||
      isMetricLayout(search.layout)) &&
    grouping.facets.length > 0
  );
}

/** Whether the layout loads no events, drawing groups or metrics. */
function isLoadedWithoutEvents(
  search: CalendarSearch,
  grouping: FacetsGrouping,
): boolean {
  return isGroupedLayout(search, grouping) || isMetricLayout(search.layout);
}

/** Refuses a facet naming an earlier facet's attribute, as one of its values does. */
function refuseRepeatedGroup(
  facets: readonly string[],
  valuedAttributes: readonly ValuedAttribute[],
): void {
  const fieldByValue = new Map<string, string>();

  for (const field of createEventGroupFields(valuedAttributes)) {
    for (const { id } of field.values) fieldByValue.set(id, field.id);
  }

  const named = new Set<string>();

  for (const facet of facets) {
    const field = fieldByValue.get(facet) ?? facet;

    if (named.has(field)) {
      refuseLink(
        "grouping",
        "Each group facet names one attribute of its own.",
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

/** The grouping for any view: the link's as written, else the default, which a day of no groups still merges its crowded events by. */
function resolveGrouping(
  search: CalendarSearch,
  valuedAttributes: readonly ValuedAttribute[],
): {
  grouping: FacetsGrouping;
  isDefaultGrouping: boolean;
} {
  const standard = defaultGroup(createEventGroupFields(valuedAttributes));
  const grouping = search.grouping?.facets.length ? search.grouping : standard;

  return { grouping, isDefaultGrouping: isDefaultGroup(grouping, standard) };
}

/** What the table's tree is read by: the columns it shows, the colors, the last day, and the page it stands on. */
function resolveTableInputs(
  search: CalendarSearch,
  valuedAttributes: readonly ValuedAttribute[],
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
      ...resolveColumns(columnIds, createEventGroupFields(valuedAttributes)),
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
    grouping: FacetsGrouping;
    isDefaultGrouping: boolean;
    layout: LayoutName | undefined;
  }>,
): FacetsGrouping {
  const { grouping, isDefaultGrouping, layout } = context;
  const isSectioned =
    layout === "timeline" || isPagedLayout(layout) || isMetricLayout(layout);

  return isDefaultGrouping && layout !== undefined && !isSectioned
    ? { facets: grouping.facets.slice(0, 1) }
    : grouping;
}

/** The events query a view reads: the period, the filter, grouping and sort, and the columns selected. */
function toQueries(
  search: CalendarSearch,
  context: Readonly<{
    catalog: Readonly<MetricCatalog>;
    filter: EventsReadQuery["filter"];
    grouping: FacetsGrouping;
    isDefaultGrouping: boolean;
    layout: LayoutName | undefined;
    read: DateSpan;
    valuedAttributes: readonly ValuedAttribute[];
  }>,
): EventsReadQuery {
  // The metric layouts order a metric sort; the API rejects it on events and ungrouped reads.
  const sort = dropMetricSorts(context.catalog, search.sorting?.facets ?? []);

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
