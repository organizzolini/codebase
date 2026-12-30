import {
  expandGrouping,
  expandSorting,
  listMissingRules,
  readDates,
} from "@codebase/presentation";

import {
  findAttributes,
  metricCatalogOptions,
  readShared,
} from "../../../calendar-frame/events-api.utilities";
import {
  buildMetricCatalog,
  dropMetricSorts,
  isMetricName,
} from "../../../layouts/components/layout-database-metrics/hooks/use-metric-catalog/use-metric-catalog.utilities";
import {
  chooseMetrics,
  readLayoutMetrics,
} from "../../../layouts/components/layout-database-metrics/hooks/use-metric-values/calendar-metrics.utilities";
import {
  readEvents,
  refuseLink,
  resolveQueries,
  resolveTreeInputs,
} from "../../../layouts/components/layout-sections/calendar-reads.utilities";
import { BASE_COLUMNS } from "../../../layouts/components/layout-sections/components/layout-database-table/layout-database-table.constants";
import { toLayoutAttributes } from "../../../query-bar/hooks/use-calendar-query/hooks/use-calendar-catalog/calendar-attributes.utilities";
import {
  listAttributeKeys,
  toKnownView,
} from "../../../query-bar/hooks/use-calendar-query/use-calendar-query.utilities";
import { readDateView } from "../../../query-bar/hooks/use-layout-parameters/hooks/use-layout/date-rules.utilities";
import {
  isMetricLayout,
  readOpeningLayout,
} from "../../../query-bar/hooks/use-layout-parameters/layout-names.utilities";
import { MAXIMUM_SORTED_ATTRIBUTES } from "../../../query-bar/query-string.constants";

import { describeLoad } from "./components/layout-empty/calendar-emptiness.utilities";
import { readGroupTree } from "./components/layout-groups-provider/calendar-group-reads.utilities";
import { toEventFilterInput } from "./components/layout-groups-provider/hooks/use-group-levels/calendar-events-api.utilities";
import { planGroupTree } from "./components/layout-groups-provider/hooks/use-group-levels/hooks/use-open-group-reads/calendar-group-plan.utilities";
import {
  getLayoutDays,
  parseCalendarDate,
  toDays,
} from "./hooks/use-calendar-days/calendar-days.utilities";

import type { AttributeFieldsFragment } from "../../../../graphql/generated/operations";
import type {
  DateSpan,
  FacetFieldsFragment,
} from "../../../calendar-frame/events-api.types";
import type { ChosenMetrics } from "../../../layouts/components/layout-database-metrics/hooks/use-metric-values/calendar-metrics.types";
import type { MetricCatalog } from "../../../layouts/components/layout-database-metrics/layout-database-metrics.types";
import type { CalendarSearch } from "../../../query-bar/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.types";
import type { CalendarData } from "./calendar-loader.types";
import type { QueryClient } from "@tanstack/react-query";

// 🌎 Public Functions

/**
 * Reads what the link's layout draws: events, groups, metrics and the empty notice; rejects, reading no more, once aborted.
 */
export async function loadCalendar(
  client: QueryClient,
  linkSearch: CalendarSearch,
  wanted: AbortSignal = new AbortController().signal,
): Promise<CalendarData> {
  const {
    anchor,
    attributes,
    catalog,
    chosen,
    facets,
    read,
    search,
    timezone,
    visible,
  } = await readBasics(client, linkSearch, wanted);
  const failure = new AbortController();
  const signal = AbortSignal.any([wanted, failure.signal]);
  const queries = resolveQueries(search, { catalog, facets, read });
  const inputs = resolveTreeInputs(search, {
    ...queries,
    anchor,
    catalog,
    chosen,
    facets,
  });
  const cleared = toEventFilterInput(listMissingRules([], attributes));
  const plan = planGroupTree(search, inputs);
  // Every read starts here and is waited on below, so one that fails leaves none to fail unseen.
  const groups =
    plan === null
      ? Promise.resolve(null)
      : readGroupTree(client, plan.query, { ...plan.options, signal });
  const events = readEvents(client, search, {
    grouping: queries.grouping,
    selected: queries.selected,
    signal,
    visible,
  });
  const metrics =
    chosen === null
      ? Promise.resolve(null)
      : readLayoutMetrics(client, {
          chosen,
          compare: search.display?.includes("compare"),
          days: inputs.days,
          filter: queries.filter,
          grouping: queries.grouping,
          signal,
        });
  const stopReads = (error: unknown): void => {
    failure.abort(error);
  };

  // A read that fails aborts the others; each is still waited on below.
  groups.catch(stopReads);
  events.catch(stopReads);

  const [eventRead, groupTree, metricRead, emptiness] = await Promise.all([
    events,
    groups,
    metrics,
    describeLoad(client, search, {
      cleared,
      events,
      filter: queries.filter,
      filtered: JSON.stringify(queries.filter) !== JSON.stringify(cleared),
      groups,
      signal,
      visible,
    }),
  ]);

  return {
    anchor,
    attributes,
    catalog,
    emptiness,
    events: eventRead.events,
    facets,
    filter: queries.effectiveFilter,
    grouping: queries.grouping,
    groups: groupTree,
    layout: search.layout,
    metrics: metricRead,
    page: eventRead.page,
    timezone,
  };
}

/** The days the reads of a link's page cover, first and last. */
export function readWindowDays(
  linkSearch: CalendarSearch,
): readonly [string, string] {
  return resolveWindow(linkSearch).days;
}

// 🔏 Private Functions

/** The link's search as the reads take it, each root written out as what the layout offers. */
function expandSearch(
  linked: CalendarSearch,
  rows: readonly AttributeFieldsFragment[],
): CalendarSearch {
  const { grouping, layout, selecting, sorting } = linked;
  const offered = toLayoutAttributes(rows, {
    columns: selecting?.attributes,
    layout,
  });

  return {
    ...linked,
    grouping: expandGrouping(offered, grouping),
    sorting: expandSorting(offered, sorting, MAXIMUM_SORTED_ATTRIBUTES),
  };
}

/** The first selected column or attribute there is none of. */
function findUnknownColumn(
  selecting: CalendarSearch["selecting"],
  facets: readonly FacetFieldsFragment[],
): string | undefined {
  const known = new Set(listAttributeKeys(facets));

  for (const { id } of BASE_COLUMNS) known.add(id);

  // A loop rather than a finding callback keeps the call stacks shallow.
  for (const name of selecting?.attributes ?? []) {
    if (!known.has(name)) return name;
  }

  return undefined;
}

/** The first selected metric there is none of. */
function findUnknownMetric(
  selecting: CalendarSearch["selecting"],
  catalog: Readonly<MetricCatalog>,
): string | undefined {
  // A loop rather than a finding callback keeps the call stacks shallow.
  for (const name of selecting?.metrics ?? []) {
    if (!isMetricName(catalog, name)) return name;
  }

  return undefined;
}

/**
 * Resolves the link's days, then reads the facets and metric catalog, and refuses a link whose names they cannot answer.
 */
async function readBasics(
  client: QueryClient,
  linkSearch: CalendarSearch,
  signal: AbortSignal,
): Promise<{
  anchor: Date;
  attributes: AttributeFieldsFragment[];
  catalog: MetricCatalog;
  chosen: ChosenMetrics | null;
  facets: FacetFieldsFragment[];
  read: DateSpan;
  search: CalendarSearch;
  timezone: string;
  visible: DateSpan;
}> {
  const {
    anchor,
    days,
    read,
    search: linked,
    visible,
  } = resolveWindow(linkSearch);
  const [{ attributes, facets, timezone }, catalog] = await Promise.all([
    findAttributes(client, days, signal),
    readMetricCatalog(client, signal),
  ]);

  // Past here nothing sees a root: its attributes stand in its place.
  // A link from before the attributes were read is read as what it is about to hold.
  const search = expandSearch(
    { ...linked, ...toKnownView(linked, facets, attributes) },
    attributes,
  );

  refuseBrokenLink(search, facets, catalog);

  const chosen = chooseMetrics(catalog, {
    layout: search.layout,
    selecting: search.selecting,
    sort: search.sorting?.levels ?? [],
  });

  return {
    anchor,
    attributes,
    catalog,
    chosen,
    facets,
    read,
    search,
    timezone,
    visible,
  };
}

/**
 * The metric catalog the API reads from the metrics table.
 */
async function readMetricCatalog(
  client: QueryClient,
  signal: AbortSignal,
): Promise<MetricCatalog> {
  return buildMetricCatalog(
    await readShared(client, metricCatalogOptions(), signal),
  );
}

/**
 * Refuses a link the site cannot read: an unknown selection, a metric sort on a layout that measures none.
 */
function refuseBrokenLink(
  search: Readonly<CalendarSearch>,
  facets: readonly FacetFieldsFragment[],
  catalog: Readonly<MetricCatalog>,
): void {
  const { layout, selecting } = search;
  const sort = search.sorting?.levels ?? [];
  const unknown =
    findUnknownColumn(selecting, facets) ??
    findUnknownMetric(selecting, catalog);

  if (unknown !== undefined) {
    refuseLink(
      "selecting",
      `No column, attribute or metric is named "${unknown}".`,
    );
  }

  if (
    !isMetricLayout(layout) &&
    dropMetricSorts(catalog, sort).length < sort.length
  ) {
    refuseLink("sorting", "This layout cannot sort by a metric.");
  }
}

/**
 * The search with the opening layout, the day it anchors on (today if none), and the days it shows and reads around it.
 */
function resolveWindow(linkSearch: CalendarSearch): {
  anchor: Date;
  days: readonly [string, string];
  read: DateSpan;
  search: CalendarSearch;
  visible: DateSpan;
} {
  // The layout stays undefined only where there is no window to measure.
  const search = {
    ...linkSearch,
    layout: readOpeningLayout(linkSearch.layout),
  };
  const view = readDateView(readDates(search.filtering?.rules), search.layout);
  const anchor = parseCalendarDate(view.day, new Date());

  const spans = getLayoutDays(search.layout, anchor, {
    lastDay: view.lastDay,
    scale: view.scale,
  });

  return { anchor, days: toDays(spans.visible), search, ...spans };
}
