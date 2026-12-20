import { publishSkyfieldFacets } from "../../../calendar-frame/components/skyfield-backdrop/hooks/use-skyfield/skyfield-details.utilities";
import {
  CONSTANTS_CACHE,
  FACETS_CACHE,
} from "../../../calendar-frame/events-api.constants";
import {
  describeDataset,
  findFacets,
} from "../../../calendar-frame/events-api.utilities";
import {
  readEvents,
  resolveQueries,
  resolveTreeInputs,
} from "../../../layouts/components/layout-sections/calendar-reads.utilities";
import { toSortLevels } from "../../../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas";
import { readOpeningLayout } from "../../../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.utilities";
import { readCached } from "../../calendar-cache.utilities";

import {
  chooseMetrics,
  readLayoutMetrics,
} from "./components/calendar-providers/components/metric-catalog-provider/calendar-metrics.utilities";
import { describeLoad } from "./components/layout-empty/calendar-emptiness.utilities";
import { readGroupTree } from "./components/layout-groups-provider/calendar-group-reads.utilities";
import { planGroupTree } from "./components/layout-groups-provider/hooks/use-group-levels/hooks/use-open-group-loader/calendar-group-plan.utilities";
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
import type { CalendarSearch } from "../../../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.types";
import type { CalendarData } from "./calendar-loader.types";
import type { ChosenMetrics } from "./components/calendar-providers/components/metric-catalog-provider/calendar-metrics.types";

// 🌎 Public Functions

/**
 * Reads what the link's layout draws: events, groups, metrics and the empty notice; rejects, reading no more, once aborted.
 */
export async function loadCalendar(
  linkSearch: CalendarSearch,
  wanted: AbortSignal = new AbortController().signal,
): Promise<CalendarData> {
  const { anchor, chosen, dataset, facets, read, search, visible } =
    await readBasics(linkSearch);

  wanted.throwIfAborted();

  const failure = new AbortController();
  const signal = AbortSignal.any([wanted, failure.signal]);
  const queries = resolveQueries(search, { facets, read });
  const inputs = resolveTreeInputs(search, {
    ...queries,
    anchor,
    chosen,
    facets,
  });
  const plan = planGroupTree(search, inputs);
  // Every read starts here and is waited on below, so one that fails leaves none to fail unseen.
  const groups =
    plan === null
      ? Promise.resolve(null)
      : readGroupTree(plan.query, { ...plan.options, signal });
  const events = readEvents(search, queries.selected, {
    anchor,
    grouping: queries.grouping,
    signal,
    visible,
  });
  const metrics =
    chosen === null
      ? Promise.resolve(null)
      : readLayoutMetrics({
          chosen,
          compare: search["layout.compare"],
          days: inputs.days,
          filter: queries.filter,
          grouping: queries.grouping,
        });
  const stopReads = (error: unknown): void => {
    failure.abort(error);
  };

  // A read that fails stops the others at their next request; each is still waited on below.
  groups.catch(stopReads);
  events.catch(stopReads);

  const [eventRead, groupTree, metricRead, emptiness] = await Promise.all([
    events,
    groups,
    metrics,
    describeLoad(
      search,
      { events, groups },
      { dataset, filtered: queries.filter !== null, visible },
    ),
  ]);

  return {
    anchor,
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
    spanning: eventRead.spanning,
  };
}

// 🔏 Private Functions

/**
 * Resolves the link's days, then reads the facets and dataset, and asks the catalog beside them for the layout's metrics.
 */
async function readBasics(linkSearch: CalendarSearch): Promise<{
  anchor: Date;
  chosen: ChosenMetrics | null;
  dataset: EventsDataset | null;
  facets: FacetFieldsFragment[];
  read: DateSpan;
  search: CalendarSearch;
  visible: DateSpan;
}> {
  const { anchor, read, search, visible } = resolveWindow(linkSearch);
  const [facets, dataset, chosen] = await Promise.all([
    readCached(FACETS_CACHE, JSON.stringify(toDays(visible)), async () =>
      findFacets(toDays(visible)),
    ),
    readCached(CONSTANTS_CACHE, "constants", describeDataset),
    chooseMetrics({
      layout: search.layout,
      linked: search["select.metrics"],
      sort: toSortLevels(search.sort),
    }),
  ]);

  publishSkyfieldFacets(facets);

  return { anchor, chosen, dataset, facets, read, search, visible };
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
