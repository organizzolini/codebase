import { ZodError } from "zod";

import {
  describeDataset,
  findFacets,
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
  resolveQueries,
  resolveTreeInputs,
} from "../../../layouts/components/layout-sections/calendar-reads.utilities";
import { BASE_COLUMNS } from "../../../layouts/components/layout-sections/components/layout-database-table/layout-database-table.constants";
import { listTagKeys } from "../../../query-bar/hooks/use-calendar-query/use-calendar-query.utilities";
import {
  readDates,
  readDateView,
} from "../../../query-bar/hooks/use-layout-parameters/hooks/use-layout/date-rules.utilities";
import {
  isMetricLayout,
  readOpeningLayout,
} from "../../../query-bar/hooks/use-layout-parameters/layout-names.utilities";
import { readSelectedMetrics } from "../../../query-bar/query-string.utilities";

import { describeLoad } from "./components/layout-empty/calendar-emptiness.utilities";
import { readGroupTree } from "./components/layout-groups-provider/calendar-group-reads.utilities";
import { planGroupTree } from "./components/layout-groups-provider/hooks/use-group-levels/hooks/use-open-group-reads/calendar-group-plan.utilities";
import {
  getLayoutDays,
  parseCalendarDate,
  toDays,
} from "./hooks/use-calendar-days/calendar-days.utilities";

import type { FacetFieldsFragment } from "../../../../graphql/generated/operations";
import type {
  DateSpan,
  EventsDataset,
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
  const { anchor, catalog, chosen, dataset, facets, read, search, visible } =
    await readBasics(client, linkSearch, wanted);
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
      dataset,
      events,
      filter: queries.filter,
      filtered: queries.filter !== null,
      groups,
      signal,
      visible,
    }),
  ]);

  return {
    anchor,
    catalog,
    dataset,
    emptiness,
    events: eventRead.events,
    facets,
    filter: queries.effectiveFilter,
    grouping: queries.grouping,
    groups: groupTree,
    layout: search.layout,
    metrics: metricRead,
    page: eventRead.page,
  };
}

/** The days the reads of a link's page cover, first and last. */
export function readWindowDays(
  linkSearch: CalendarSearch,
): readonly [string, string] {
  return toDays(resolveWindow(linkSearch).visible);
}

// 🔏 Private Functions

/**
 * Resolves the link's days, then reads the facets, dataset and metric catalog, and refuses a link whose names they cannot answer.
 */
async function readBasics(
  client: QueryClient,
  linkSearch: CalendarSearch,
  signal: AbortSignal,
): Promise<{
  anchor: Date;
  catalog: MetricCatalog;
  chosen: ChosenMetrics | null;
  dataset: EventsDataset | null;
  facets: FacetFieldsFragment[];
  read: DateSpan;
  search: CalendarSearch;
  visible: DateSpan;
}> {
  const { anchor, read, search, visible } = resolveWindow(linkSearch);
  const [facets, dataset, catalog] = await Promise.all([
    findFacets(client, toDays(visible), signal),
    describeDataset(client, signal),
    readMetricCatalog(client, signal),
  ]);

  refuseBrokenLink(search, facets, catalog);

  const chosen = chooseMetrics(catalog, {
    layout: search.layout,
    linked: readSelectedMetrics(search.select, catalog),
    sort: search.sort ?? [],
  });

  return { anchor, catalog, chosen, dataset, facets, read, search, visible };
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
 * Refuses a link selecting a name that no column, tag or metric has, or sorting by a metric on a layout that measures none.
 */
function refuseBrokenLink(
  { layout, select = [], sort = [] }: Readonly<CalendarSearch>,
  facets: readonly FacetFieldsFragment[],
  catalog: Readonly<MetricCatalog>,
): void {
  const known = new Set(listTagKeys(facets));

  for (const { id } of BASE_COLUMNS) known.add(id);

  const unknown = select.find(
    (name) => !known.has(name) && !isMetricName(catalog, name),
  );

  if (unknown !== undefined) {
    refuseLink("select", `No column, tag or metric is named "${unknown}".`);
  }

  if (
    !isMetricLayout(layout) &&
    dropMetricSorts(catalog, sort).length < sort.length
  ) {
    refuseLink("sort", "This layout cannot sort by a metric.");
  }
}

/**
 * Refuses the link as a broken one, its fault under the parameter it is in.
 */
function refuseLink(parameter: string, message: string): never {
  throw new Error(message, {
    cause: new ZodError([{ code: "custom", message, path: [parameter] }]),
  });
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
  const view = readDateView(readDates(search.filter), search.layout);
  const anchor = parseCalendarDate(view.day, new Date());

  return {
    anchor,
    search,
    ...getLayoutDays(search.layout, anchor, {
      lastDay: view.lastDay,
      scale: view.scale,
    }),
  };
}
